from pydantic import BaseModel
from typing import Optional, List

# Схемы для растений (Приложение Д ВКР)

class PlantBase(BaseModel):
    name: str
    latin_name: Optional[str] = None
    description: Optional[str] = None
    care_tips: Optional[str] = None

class PlantCreate(PlantBase):
    pass

class PlantUpdate(BaseModel):
    name: Optional[str] = None
    latin_name: Optional[str] = None
    description: Optional[str] = None
    care_tips: Optional[str] = None

class PlantResponse(PlantBase):
    id: int
    
    class Config:
        from_attributes = True