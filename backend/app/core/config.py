class Settings:
    DATABASE_URL: str = "postgresql://postgres:123@localhost:5432/plant_doctor"
    SECRET_KEY: str = "your-super-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    BACKEND_CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000"]

settings = Settings()
print(f"Загружена БД: {settings.DATABASE_URL}")