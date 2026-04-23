# backend/app/main_test.py - упрощенная версия для теста
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Plant Doctor API работает!"}

@app.get("/plants")
def get_plants():
    return [{"id": 1, "name": "Томат"}, {"id": 2, "name": "Огурец"}]