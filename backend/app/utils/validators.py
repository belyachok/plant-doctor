"""
Вспомогательные функции для валидации данных (глава 3.1)
"""

import re
from typing import List, Dict, Any


def validate_username(username: str) -> bool:
    """
    Проверка корректности имени пользователя
    
    Требования:
    - Длина от 3 до 50 символов
    - Только буквы, цифры, underscore и дефис
    """
    if not username or len(username) < 3 or len(username) > 50:
        return False
    pattern = r'^[a-zA-Z0-9_-]+$'
    return bool(re.match(pattern, username))


def validate_email(email: str) -> bool:
    """
    Проверка корректности email адреса
    """
    if not email:
        return False
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email))


def validate_password(password: str) -> bool:
    """
    Проверка надежности пароля
    
    Требования:
    - Длина не менее 6 символов
    """
    return len(password) >= 6


def validate_plant_name(name: str) -> bool:
    """
    Проверка названия растения
    """
    return bool(name and len(name) >= 2 and len(name) <= 100)


def validate_symptom_ids(symptom_ids: List[int]) -> bool:
    """
    Проверка списка ID симптомов
    """
    if not symptom_ids:
        return False
    return all(isinstance(i, int) and i > 0 for i in symptom_ids)


def validate_conditions(conditions: Dict[str, Any]) -> Dict[str, Any]:
    """
    Валидация и нормализация условий окружающей среды (глава 2.2)
    
    Корректирует значения:
    - humidity: от 0 до 100
    - temperature: от -50 до 60
    - overwatered: boolean
    """
    validated = {}
    
    # Влажность (0-100%)
    humidity = conditions.get("humidity")
    if humidity is not None:
        try:
            h = float(humidity)
            validated["humidity"] = max(0, min(100, h))
        except (ValueError, TypeError):
            validated["humidity"] = None
    else:
        validated["humidity"] = None
    
    # Температура (-50 до +60°C)
    temperature = conditions.get("temperature")
    if temperature is not None:
        try:
            t = float(temperature)
            validated["temperature"] = max(-50, min(60, t))
        except (ValueError, TypeError):
            validated["temperature"] = None
    else:
        validated["temperature"] = None
    
    # Переувлажнение
    validated["overwatered"] = bool(conditions.get("overwatered", False))
    
    return validated


def sanitize_input(text: str) -> str:
    """
    Очистка входного текста от потенциально опасных символов (XSS защита)
    """
    if not text:
        return ""
    # Удаляем потенциально опасные теги
    dangerous_patterns = [
        r'<script.*?>.*?</script>',
        r'javascript:',
        r'onclick\s*=',
        r'onload\s*=',
    ]
    for pattern in dangerous_patterns:
        text = re.sub(pattern, '', text, flags=re.IGNORECASE)
    return text.strip()