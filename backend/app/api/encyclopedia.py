from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from ..core.database import get_db
from ..models.models import Disease, Symptom
from ..schemas.disease import DiseaseResponse
from ..schemas.symptom import SymptomResponse

router = APIRouter(tags=["encyclopedia"])

@router.get("/diseases", response_model=List[DiseaseResponse])
def get_all_diseases(db: Session = Depends(get_db)):
    diseases = db.query(Disease).all()
    return diseases

@router.get("/symptoms", response_model=List[SymptomResponse])
def get_all_symptoms(db: Session = Depends(get_db)):
    symptoms = db.query(Symptom).all()
    return symptoms