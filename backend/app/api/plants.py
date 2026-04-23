from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..core.database import get_db
from ..models.models import Plant, Symptom, Disease
from ..schemas.plant import PlantResponse, PlantCreate, PlantUpdate
from ..schemas.disease import DiseaseResponse
from ..schemas.symptom import SymptomResponse

router = APIRouter(prefix="/plants", tags=["plants"])

@router.get("/", response_model=List[PlantResponse])
def get_plants(db: Session = Depends(get_db)):
    plants = db.query(Plant).all()
    return plants

@router.get("/{plant_id}", response_model=PlantResponse)
def get_plant(plant_id: int, db: Session = Depends(get_db)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Растение не найдено")
    return plant

@router.get("/{plant_id}/symptoms", response_model=List[dict])
def get_symptoms_by_plant(plant_id: int, db: Session = Depends(get_db)):
    plant = db.query(Plant).filter(Plant.id == plant_id).first()
    if not plant:
        raise HTTPException(status_code=404, detail="Растение не найдено")
    
    symptoms_dict = {}
    
    for disease in plant.diseases:
        for symptom in disease.symptoms:
            if symptom.id not in symptoms_dict:
                symptoms_dict[symptom.id] = {
                    "id": symptom.id,
                    "name": symptom.name,
                    "description": symptom.description,
                    "category": symptom.category
                }
    
    return list(symptoms_dict.values())