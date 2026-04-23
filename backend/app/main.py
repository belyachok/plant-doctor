from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .api import auth, plants, diagnosis, history, admin, encyclopedia

# Создание экземпляра приложения FastAPI (глава 3.3)
app = FastAPI(
    title="Экспертная система для диагностики болезней растений",
    description="""
    Система проводит диагностику болезней растений на основе введенных симптомов и контекстных данных.
    
    ## Основные возможности:
    - Диагностика по симптомам с весовыми коэффициентами
    - Учет условий окружающей среды (влажность, температура, переувлажнение)
    - Формирование персонализированных рекомендаций
    - История консультаций для авторизованных пользователей
    - Администрирование базы знаний
    
    ## Алгоритм диагностики (глава 2.3):
    confidence = (matched_weight / total_weight) × 100
    Порог уверенности: 30%
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Настройка CORS для взаимодействия с React фронтендом (глава 3.3)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключение роутеров (глава 3.3)
app.include_router(auth.router)
app.include_router(plants.router)
app.include_router(diagnosis.router)
app.include_router(history.router)
app.include_router(admin.router)
app.include_router(encyclopedia.router)


@app.get("/")
def root():
    """Корневой эндпоинт"""
    return {
        "message": "Экспертная система для диагностики болезней растений",
        "docs": "/docs",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    """Проверка работоспособности"""
    return {"status": "ok"}