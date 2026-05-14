from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from ..core.database import get_db
from ..core.dependencies import get_current_admin
from ..models.models import User, Plant, Disease, Symptom, Consultation, plant_disease, disease_symptom
from ..schemas.plant import PlantCreate, PlantUpdate, PlantResponse
from ..schemas.disease import DiseaseCreate, DiseaseUpdate, DiseaseResponse
from ..schemas.symptom import SymptomCreate, SymptomUpdate, SymptomResponse
from ..schemas.user import UserResponse

router = APIRouter(prefix="/admin", tags=["admin"])

# ========== РАСТЕНИЯ ==========
@router.post("/plants", response_model=PlantResponse)
def create_plant(plant_data: PlantCreate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    existing = db.query(Plant).filter(Plant.name == plant_data.name).first()
    if existing:
        raise HTTPException(400, "Растение с таким названием уже существует")
    new_plant = Plant(**plant_data.model_dump())
    db.add(new_plant)
    db.commit()
    db.refresh(new_plant)
    return new_plant

# ========== ПОЛУЧЕНИЕ СПИСКОВ ДЛЯ АДМИНКИ ==========
@router.get("/diseases", response_model=List[DiseaseResponse])
def get_diseases_for_admin(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    """Получение списка всех болезней (для админ-панели)"""
    diseases = db.query(Disease).all()
    return diseases

@router.get("/symptoms", response_model=List[SymptomResponse])
def get_symptoms_for_admin(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    """Получение списка всех симптомов (для админ-панели)"""
    symptoms = db.query(Symptom).all()
    return symptoms

@router.put("/plants/{plant_id}", response_model=PlantResponse)
def update_plant(plant_id: int, plant_data: PlantUpdate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(404, "Растение не найдено")
    for key, value in plant_data.model_dump(exclude_unset=True).items():
        setattr(plant, key, value)
    db.commit()
    db.refresh(plant)
    return plant

@router.delete("/plants/{plant_id}")
def delete_plant(plant_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(404, "Растение не найдено")
    db.delete(plant)
    db.commit()
    return {"message": "Растение удалено"}

# ========== БОЛЕЗНИ ==========
@router.post("/diseases", response_model=DiseaseResponse)
def create_disease(disease_data: DiseaseCreate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    existing = db.query(Disease).filter(Disease.name == disease_data.name).first()
    if existing:
        raise HTTPException(400, "Болезнь уже существует")
    new_disease = Disease(
        name=disease_data.name,
        description=disease_data.description,
        cause=disease_data.cause,
        treatment=disease_data.treatment,
        prevention=disease_data.prevention,
        source=disease_data.source
    )
    db.add(new_disease)
    db.flush()
    if disease_data.plant_ids:
        plants = db.query(Plant).filter(Plant.id.in_(disease_data.plant_ids)).all()
        new_disease.plants = plants
    if disease_data.symptom_weights:
        for symptom_id, weight in disease_data.symptom_weights.items():
            db.execute(disease_symptom.insert().values(
                disease_id=new_disease.id,
                symptom_id=symptom_id,
                weight=weight
            ))
    db.commit()
    db.refresh(new_disease)
    return new_disease

@router.put("/diseases/{disease_id}", response_model=DiseaseResponse)
def update_disease(disease_id: int, disease_data: DiseaseUpdate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(404, "Болезнь не найдена")
    for key, value in disease_data.model_dump(exclude_unset=True).items():
        setattr(disease, key, value)
    db.commit()
    db.refresh(disease)
    return disease

@router.delete("/diseases/{disease_id}")
def delete_disease(disease_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(404, "Болезнь не найдена")
    db.delete(disease)
    db.commit()
    return {"message": "Болезнь удалена"}

# ========== СИМПТОМЫ ==========
@router.post("/symptoms", response_model=SymptomResponse)
def create_symptom(symptom_data: SymptomCreate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    existing = db.query(Symptom).filter(Symptom.name == symptom_data.name).first()
    if existing:
        raise HTTPException(400, "Симптом уже существует")
    new_symptom = Symptom(**symptom_data.model_dump())
    db.add(new_symptom)
    db.commit()
    db.refresh(new_symptom)
    return new_symptom

@router.put("/symptoms/{symptom_id}", response_model=SymptomResponse)
def update_symptom(symptom_id: int, symptom_data: SymptomUpdate, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
    if not symptom:
        raise HTTPException(404, "Симптом не найден")
    for key, value in symptom_data.model_dump(exclude_unset=True).items():
        setattr(symptom, key, value)
    db.commit()
    db.refresh(symptom)
    return symptom

@router.delete("/symptoms/{symptom_id}")
def delete_symptom(symptom_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
    if not symptom:
        raise HTTPException(404, "Симптом не найден")
    db.delete(symptom)
    db.commit()
    return {"message": "Симптом удален"}

# ========== ПОЛЬЗОВАТЕЛИ ==========
@router.get("/users", response_model=List[UserResponse])
def get_users(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    users = db.query(User).all()
    return users

@router.patch("/users/{user_id}/toggle-admin")
def toggle_admin(user_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "Пользователь не найден")
    user.is_admin = not user.is_admin
    db.commit()
    return {"is_admin": user.is_admin}

@router.patch("/users/{user_id}/toggle-block")
def toggle_block(user_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "Пользователь не найден")
    user.is_active = not getattr(user, 'is_active', True)
    db.commit()
    return {"is_active": user.is_active}

# ========== ВЕСА СИМПТОМОВ ==========
@router.post("/diseases/{disease_id}/symptoms/{symptom_id}/weight")
def set_symptom_weight(
    disease_id: int,
    symptom_id: int,
    weight: float,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    stmt = disease_symptom.update().where(
        disease_symptom.c.disease_id == disease_id,
        disease_symptom.c.symptom_id == symptom_id
    ).values(weight=weight)
    result = db.execute(stmt)
    if result.rowcount == 0:
        db.execute(disease_symptom.insert().values(
            disease_id=disease_id,
            symptom_id=symptom_id,
            weight=weight
        ))
    db.commit()
    return {"weight": weight}

# ========== АНАЛИТИКА ==========
@router.get("/analytics/diagnoses")
def get_diagnosis_stats(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    stats = db.query(
        Disease.name,
        func.count(Consultation.id).label('count')
    ).join(Consultation, Consultation.result_disease_id == Disease.id)\
     .group_by(Disease.id).order_by(func.count(Consultation.id).desc()).limit(10).all()
    return [{"disease": name, "count": count} for name, count in stats]

@router.get("/analytics/consultations")
def get_consultation_stats(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    total = db.query(Consultation).count()
    per_day = db.query(
        func.date(Consultation.created_at).label('date'),
        func.count(Consultation.id).label('count')
    ).group_by('date').order_by('date').all()
    return {
        "total": total,
        "daily": [{"date": str(date), "count": cnt} for date, cnt in per_day]
    }