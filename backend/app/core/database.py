from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

# Создание движка PostgreSQL с пулом соединений (глава 3.1)
# Пул: 10 постоянных соединений, до 20 дополнительных
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Фабрика сессий
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Базовый класс для моделей SQLAlchemy
Base = declarative_base()

def get_db():
    """Функция зависимости для получения сессии БД (глава 3.3)"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()