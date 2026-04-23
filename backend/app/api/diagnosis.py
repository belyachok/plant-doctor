from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import json

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.models import User, Consultation, Plant, Disease
from ..services.inference import InferenceEngine
from ..schemas.diagnosis import DiagnosisRequest, DiagnosisResultItem, ConsultationResponse
from ..schemas.disease import DiseaseResponse
from ..schemas.symptom import SymptomResponse
from ..schemas.plant import PlantResponse

router = APIRouter(tags=["diagnosis"])

@router.post("/diagnose", response_model=List[DiagnosisResultItem])
def diagnose(
    request: DiagnosisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Проведение диагностики (глава 3.3, таблица Г.4)
    
    На основе выбранных симптомов и условий окружающей среды
    возвращает список возможных диагнозов с уверенностью
    """
    # Проверка существования растения
    plant = db.query(Plant).filter(Plant.id == request.plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Растение не найдено")
    
    # Запуск механизма логического вывода (глава 3.2)
    engine = InferenceEngine(db)
    results = engine.diagnose(
        plant_id=request.plant_id,
        symptom_ids=request.symptom_ids,
        conditions=request.conditions
    )
    
    # Сохранение результатов в историю для авторизованного пользователя (глава 3.2)
    if results:
        best_result = results[0]  # Самый вероятный диагноз
        consultation = Consultation(
            user_id=current_user.id,
            plant_id=request.plant_id,
            result_disease_id=best_result["disease"].id,
            symptoms_selected=json.dumps(request.symptom_ids),
            confidence=best_result["confidence"]
        )
        db.add(consultation)
        db.commit()
    
    # Форматирование ответа
    formatted_results = []
    for result in results:
        formatted_results.append({
            "disease": result["disease"],
            "confidence": result["confidence"],
            "matching_symptoms": result["matching_symptoms"]
        })
    
    return formatted_results

@router.get("/history", response_model=List[ConsultationResponse])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Получение истории консультаций текущего пользователя (глава 3.3, таблица Г.5)
    """
    consultations = db.query(Consultation).filter(
        Consultation.user_id == current_user.id
    ).order_by(Consultation.created_at.desc()).all()
    
    result = []
    for c in consultations:
        result.append({
            "id": c.id,
            "plant": c.plant,
            "result_disease": c.result_disease,
            "symptoms_selected": json.loads(c.symptoms_selected) if c.symptoms_selected else [],
            "confidence": c.confidence,
            "created_at": c.created_at.isoformat()
        })
    
    return result