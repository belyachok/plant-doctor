from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..core.database import get_db
from ..core.dependencies import get_current_admin
from ..models.models import User, Plant, Disease, Symptom, plant_disease, disease_symptom
from ..schemas.plant import PlantCreate, PlantUpdate, PlantResponse
from ..schemas.disease import DiseaseCreate, DiseaseUpdate, DiseaseResponse
from ..schemas.symptom import SymptomCreate, SymptomUpdate, SymptomResponse
from ..schemas.user import UserResponse

router = APIRouter(prefix="/admin", tags=["admin"])

# ============================================
# Управление растениями (глава 3.2)
# ============================================

@router.post("/plants", response_model=PlantResponse)
def create_plant(
    plant_data: PlantCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Добавление нового растения (таблица Г.6)"""
    existing = db.query(Plant).filter(Plant.name == plant_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Растение с таким названием уже существует")
    
    new_plant = Plant(**plant_data.model_dump())
    db.add(new_plant)
    db.commit()
    db.refresh(new_plant)
    return new_plant

@router.put("/plants/{plant_id}", response_model=PlantResponse)
def update_plant(
    plant_id: int,
    plant_data: PlantUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Редактирование растения (таблица Г.6)"""
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Растение не найдено")
    
    for key, value in plant_data.model_dump(exclude_unset=True).items():
        setattr(plant, key, value)
    
    db.commit()
    db.refresh(plant)
    return plant

@router.delete("/plants/{plant_id}")
def delete_plant(
    plant_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Удаление растения (таблица Г.6)"""
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Растение не найдено")
    
    db.delete(plant)
    db.commit()
    return {"message": "Растение удалено"}

# ============================================
# Управление болезнями (глава 3.2)
# ============================================

@router.post("/diseases", response_model=DiseaseResponse)
def create_disease(
    disease_data: DiseaseCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Добавление новой болезни (таблица Г.6)"""
    existing = db.query(Disease).filter(Disease.name == disease_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Болезнь с таким названием уже существует")
    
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
    
    # Связываем с растениями
    if disease_data.plant_ids:
        plants = db.query(Plant).filter(Plant.id.in_(disease_data.plant_ids)).all()
        new_disease.plants = plants
    
    # Связываем с симптомами и устанавливаем веса
    if disease_data.symptom_weights:
        for symptom_id, weight in disease_data.symptom_weights.items():
            stmt = disease_symptom.insert().values(
                disease_id=new_disease.id,
                symptom_id=symptom_id,
                weight=weight
            )
            db.execute(stmt)
    
    db.commit()
    db.refresh(new_disease)
    return new_disease

@router.put("/diseases/{disease_id}", response_model=DiseaseResponse)
def update_disease(
    disease_id: int,
    disease_data: DiseaseUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Редактирование болезни (таблица Г.6)"""
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Болезнь не найдена")
    
    for key, value in disease_data.model_dump(exclude_unset=True).items():
        setattr(disease, key, value)
    
    db.commit()
    db.refresh(disease)
    return disease

@router.delete("/diseases/{disease_id}")
def delete_disease(
    disease_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Удаление болезни (таблица Г.6)"""
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if not disease:
        raise HTTPException(status_code=404, detail="Болезнь не найдена")
    
    db.delete(disease)
    db.commit()
    return {"message": "Болезнь удалена"}

# ============================================
# Управление симптомами (глава 3.2)
# ============================================

@router.post("/symptoms", response_model=SymptomResponse)
def create_symptom(
    symptom_data: SymptomCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Добавление нового симптома (таблица Г.6)"""
    existing = db.query(Symptom).filter(Symptom.name == symptom_data.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Симптом с таким названием уже существует")
    
    new_symptom = Symptom(**symptom_data.model_dump())
    db.add(new_symptom)
    db.commit()
    db.refresh(new_symptom)
    return new_symptom

@router.put("/symptoms/{symptom_id}", response_model=SymptomResponse)
def update_symptom(
    symptom_id: int,
    symptom_data: SymptomUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Редактирование симптома (таблица Г.6)"""
    symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
    if not symptom:
        raise HTTPException(status_code=404, detail="Симптом не найден")
    
    for key, value in symptom_data.model_dump(exclude_unset=True).items():
        setattr(symptom, key, value)
    
    db.commit()
    db.refresh(symptom)
    return symptom

@router.delete("/symptoms/{symptom_id}")
def delete_symptom(
    symptom_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Удаление симптома (таблица Г.6)"""
    symptom = db.query(Symptom).filter(Symptom.id == symptom_id).first()
    if not symptom:
        raise HTTPException(status_code=404, detail="Симптом не найден")
    
    db.delete(symptom)
    db.commit()
    return {"message": "Симптом удален"}

# ============================================
# Управление пользователями (глава 3.2)
# ============================================

@router.get("/users", response_model=List[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Список всех пользователей (таблица Г.6)"""
    users = db.query(User).all()
    return users

@router.get("/diseases", response_model=List[DiseaseResponse])
def get_diseases(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    diseases = db.query(Disease).all()
    return diseases

@router.get("/symptoms", response_model=List[SymptomResponse])
def get_symptoms(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    symptoms = db.query(Symptom).all()
    return symptoms