from pydantic import BaseModel
from typing import Optional

# Схемы для симптомов

class SymptomBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = None  # листья, стебель, плоды, общее, вредители

class SymptomCreate(SymptomBase):
    pass

class SymptomUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None

class SymptomResponse(SymptomBase):
    id: int
    
    class Config:
        from_attributes = True