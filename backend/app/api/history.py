from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import json

from ..core.database import get_db
from ..core.dependencies import get_current_user
from ..models.models import User, Consultation
from ..schemas.diagnosis import ConsultationResponse

router = APIRouter(prefix="/history", tags=["history"])

@router.get("/", response_model=List[ConsultationResponse])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Получение истории консультаций пользователя (глава 3.3, таблица Г.5)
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