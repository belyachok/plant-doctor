from pydantic import BaseModel
from typing import Optional, List

# Схемы для болезней

class DiseaseBase(BaseModel):
    name: str
    description: Optional[str] = None
    cause: Optional[str] = None
    treatment: Optional[str] = None
    prevention: Optional[str] = None
    source: Optional[str] = None

class DiseaseCreate(DiseaseBase):
    plant_ids: Optional[List[int]] = None      # ID растений, которые поражает
    symptom_weights: Optional[dict] = None    # {symptom_id: weight}

class DiseaseUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    cause: Optional[str] = None
    treatment: Optional[str] = None
    prevention: Optional[str] = None
    source: Optional[str] = None

class DiseaseResponse(DiseaseBase):
    id: int
    
    class Config:
        from_attributes = True