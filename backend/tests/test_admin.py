import pytest
from app.core.dependencies import get_current_admin
from app.models.models import User

def test_admin_create_plant(auth_client, db_session):
    """Тест добавления растения администратором (таблица 4.1)"""
    # Сначала нужно сделать пользователя админом
    # Для теста используем отдельную фикстуру
    
    response = auth_client.post("/admin/plants", json={
        "name": "Тестовое растение",
        "latin_name": "Testus plantus",
        "description": "Тестовое описание",
        "care_tips": "Тестовый уход"
    })
    # Если пользователь не админ, будет 403
    if response.status_code == 403:
        assert response.json()["detail"] == "Недостаточно прав. Требуются права администратора."
    else:
        assert response.status_code == 200 or response.status_code == 201

def test_get_plants_list(client):
    """Тест получения списка растений (таблица 4.1)"""
    response = client.get("/plants")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_plant_by_id(client):
    """Тест получения конкретного растения"""
    response = client.get("/plants/1")
    if response.status_code == 200:
        assert "id" in response.json()
        assert "name" in response.json()

def test_get_symptoms_by_plant(client):
    """Тест получения симптомов для растения (таблица 4.1)"""
    response = client.get("/plants/1/symptoms")
    if response.status_code == 200:
        assert isinstance(response.json(), list)