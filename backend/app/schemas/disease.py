from pydantic import BaseModel
from typing import List, Optional, Dict

class DiseaseBase(BaseModel):
    name: str
    description: str
    cause: str
    treatment: str
    prevention: str
    source: Optional[str] = None

class DiseaseCreate(DiseaseBase):
    plant_ids: Optional[List[int]] = []
    symptom_weights: Optional[Dict[int, float]] = {}

class DiseaseUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    cause: Optional[str] = None
    treatment: Optional[str] = None
    prevention: Optional[str] = None
    source: Optional[str] = None

class DiseaseResponse(DiseaseBase):
    id: int
    plants: Optional[List['PlantResponse']] = []
    symptoms: Optional[List['SymptomResponse']] = []

    class Config:
        from_attributes = True