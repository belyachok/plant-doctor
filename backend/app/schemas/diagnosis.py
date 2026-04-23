from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from .disease import DiseaseResponse
from .symptom import SymptomResponse
from .plant import PlantResponse


class DiagnosisRequest(BaseModel):
    """Запрос на диагностику (глава 2.3, Приложение Д)"""
    plant_id: int
    symptom_ids: List[int]
    conditions: Optional[Dict[str, Any]] = {}


class DiagnosisResultItem(BaseModel):
    """Результат диагностики для одной болезни (Приложение Д)"""
    disease: DiseaseResponse
    confidence: float
    matching_symptoms: List[SymptomResponse]


class ConsultationResponse(BaseModel):
    """История консультации"""
    id: int
    plant: PlantResponse
    result_disease: Optional[DiseaseResponse] = None
    symptoms_selected: List[int]
    confidence: Optional[float] = None
    created_at: str
    
    class Config:
        from_attributes = True