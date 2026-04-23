import pytest

def test_register_success(client):
    """Тест успешной регистрации (таблица 4.1)"""
    response = client.post("/register", json={
        "username": "newuser",
        "email": "new@example.com",
        "password": "newpass123"
    })
    assert response.status_code == 201
    assert response.json()["username"] == "newuser"
    assert response.json()["email"] == "new@example.com"

def test_register_duplicate_username(client):
    """Тест регистрации с существующим username (таблица 4.1)"""
    response = client.post("/register", json={
        "username": "testuser",
        "email": "another@example.com",
        "password": "pass123"
    })
    assert response.status_code == 400
    assert "уже существует" in response.json()["detail"]

def test_login_success(client):
    """Тест успешного входа (таблица 4.1)"""
    response = client.post("/token", data={
        "username": "testuser",
        "password": "testpass123"
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert response.json()["token_type"] == "bearer"

def test_login_wrong_password(client):
    """Тест входа с неверным паролем (таблица 4.1)"""
    response = client.post("/token", data={
        "username": "testuser",
        "password": "wrongpass"
    })
    assert response.status_code == 401
    assert "Неверное" in response.json()["detail"]