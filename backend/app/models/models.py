from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..core.database import Base

# ============================================
# Ассоциативные таблицы (многие-ко-многим)
# В соответствии с ER-диаграммой (Приложение В ВКР)
# ============================================

# Связь растений и болезней (M:N) - Таблица В.5
plant_disease = Table(
    'plant_disease',
    Base.metadata,
    Column('plant_id', Integer, ForeignKey('plants.id', ondelete='CASCADE'), primary_key=True),
    Column('disease_id', Integer, ForeignKey('diseases.id', ondelete='CASCADE'), primary_key=True)
)

# Связь болезней и симптомов с весами (M:N) - Таблица В.6
disease_symptom = Table(
    'disease_symptom',
    Base.metadata,
    Column('disease_id', Integer, ForeignKey('diseases.id', ondelete='CASCADE'), primary_key=True),
    Column('symptom_id', Integer, ForeignKey('symptoms.id', ondelete='CASCADE'), primary_key=True),
    Column('weight', Float, default=1.0)  # Весовой коэффициент симптома (глава 2.2)
)

# ============================================
# Основные модели (Таблицы В.1 - В.7)
# ============================================

class User(Base):
    """Модель пользователя (Таблица В.1)"""
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Связи
    consultations = relationship("Consultation", back_populates="user", cascade="all, delete-orphan")

class Plant(Base):
    """Модель растения (Таблица В.2)"""
    __tablename__ = 'plants'
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    latin_name = Column(String(100))
    description = Column(Text)
    care_tips = Column(Text)
    
    # Связи (многие-ко-многим с болезнями)
    diseases = relationship("Disease", secondary=plant_disease, back_populates="plants")
    consultations = relationship("Consultation", back_populates="plant")

class Symptom(Base):
    """Модель симптома (Таблица В.3)"""
    __tablename__ = 'symptoms'
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), unique=True, nullable=False, index=True)
    description = Column(Text)
    category = Column(String(50))  # Категории: листья, стебель, плоды, общее, вредители
    
    # Связи (многие-ко-многим с болезнями)
    diseases = relationship("Disease", secondary=disease_symptom, back_populates="symptoms")

class Disease(Base):
    """Модель болезни (Таблица В.4)"""
    __tablename__ = 'diseases'
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), unique=True, nullable=False, index=True)
    description = Column(Text)
    cause = Column(Text)          # Причина возникновения
    treatment = Column(Text)      # Методы лечения
    prevention = Column(Text)     # Профилактические меры
    source = Column(String(500))  # Источник информации (литература)
    
    # Связи
    plants = relationship("Plant", secondary=plant_disease, back_populates="diseases")
    symptoms = relationship("Symptom", secondary=disease_symptom, back_populates="diseases")
    consultations = relationship("Consultation", back_populates="result_disease")

class Consultation(Base):
    """История консультаций (Таблица В.7)"""
    __tablename__ = 'consultations'
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id', ondelete='SET NULL'), nullable=True)
    plant_id = Column(Integer, ForeignKey('plants.id', ondelete='CASCADE'))
    result_disease_id = Column(Integer, ForeignKey('diseases.id', ondelete='SET NULL'), nullable=True)
    symptoms_selected = Column(Text)  # JSON список выбранных симптомов
    confidence = Column(Float)         # Уверенность в диагнозе (%)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Связи
    user = relationship("User", back_populates="consultations")
    plant = relationship("Plant", back_populates="consultations")
    result_disease = relationship("Disease", back_populates="consultations")