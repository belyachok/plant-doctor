import pytest

def test_get_plants(client):
    """Тест получения списка растений (таблица 4.1)"""
    response = client.get("/plants")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_diagnosis_with_full_symptoms(auth_client):
    """Тест диагностики с полным набором симптомов (таблица 4.2)"""
    # Сначала создаем тестовые данные через init_db
    # Здесь проверяем, что эндпоинт работает
    response = auth_client.post("/diagnose", json={
        "plant_id": 1,
        "symptom_ids": [1, 2, 3],
        "conditions": {"humidity": 85, "temperature": 20, "overwatered": False}
    })
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_diagnosis_empty_symptoms(auth_client):
    """Тест диагностики с пустым списком симптомов (таблица 4.1)"""
    response = auth_client.post("/diagnose", json={
        "plant_id": 1,
        "symptom_ids": [],
        "conditions": {}
    })
    assert response.status_code == 200
    assert len(response.json()) == 0

def test_diagnosis_invalid_plant(auth_client):
    """Тест диагностики с несуществующим растением"""
    response = auth_client.post("/diagnose", json={
        "plant_id": 999,
        "symptom_ids": [1],
        "conditions": {}
    })
    assert response.status_code == 404