from sqlalchemy.orm import Session
from ..models.models import Plant, Disease, Symptom, disease_symptom

class InferenceEngine:
    """
    Механизм логического вывода экспертной системы (глава 3.2)
    
    Алгоритм вычисления уверенности (формула 1.1 из главы 2.3):
    confidence = (matched_weight / total_weight) × 100
    
    Порог уверенности: 30% (глава 2.3)
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def diagnose(self, plant_id: int, symptom_ids: list, conditions: dict = None):
        """
        Выполнение диагностики на основе выбранных симптомов и условий
        
        Аргументы:
            plant_id: идентификатор растения
            symptom_ids: список ID выбранных пользователем симптомов
            conditions: словарь с условиями окружающей среды
                - humidity: влажность воздуха (%)
                - temperature: температура (°C)
                - overwatered: переувлажнение почвы
        
        Возвращает:
            Список словарей с результатами диагностики, отсортированный по убыванию уверенности
        """
        if conditions is None:
            conditions = {}
        
        # Получение растения (глава 3.2)
        plant = self.db.query(Plant).filter(Plant.id == plant_id).first()
        if not plant:
            return []
        
        results = []
        
        # Перебор всех болезней, связанных с растением (глава 3.2)
        for disease in plant.diseases:
            # Получение весов симптомов для данной болезни
            symptom_weights = self.db.query(disease_symptom).filter(
                disease_symptom.c.disease_id == disease.id
            ).all()
            
            if not symptom_weights:
                continue
            
            # Вычисление общего веса всех симптомов болезни (total_weight)
            total_weight = sum(sw.weight for sw in symptom_weights)
            
            # Вычисление суммы весов выбранных пользователем симптомов (matched_weight)
            matched_weight = 0
            matching_symptoms = []
            
            for sw in symptom_weights:
                if sw.symptom_id in symptom_ids:
                    symptom = self.db.query(Symptom).filter(Symptom.id == sw.symptom_id).first()
                    if symptom:
                        matched_weight += sw.weight
                        matching_symptoms.append(symptom)
            
            # Вычисление уверенности по формуле 1.1
            if total_weight > 0:
                confidence = (matched_weight / total_weight) * 100
            else:
                confidence = 0
            
            # Учет условий окружающей среды (корректирующие коэффициенты) - глава 2.2
            confidence = self._apply_environmental_factors(disease.name, confidence, conditions)
            
            # Ограничение максимальной уверенности 100%
            confidence = min(confidence, 100.0)
            
            # Порог уверенности 30% - отсекаем маловероятные диагнозы (глава 2.3)
            if confidence >= 30 and matching_symptoms:
                results.append({
                    "disease": disease,
                    "confidence": round(confidence, 1),
                    "matching_symptoms": matching_symptoms
                })
        
        # Сортировка по убыванию уверенности (глава 3.2)
        results.sort(key=lambda x: x["confidence"], reverse=True)
        
        return results
    
    def _apply_environmental_factors(self, disease_name: str, confidence: float, conditions: dict) -> float:
        """
        Применение корректирующих коэффициентов в зависимости от условий окружающей среды
        (глава 2.2, таблица 2.2)
        
        Корректирующие коэффициенты:
        - Фитофтороз: влажность > 80% → ×1.2
        - Мучнистая роса: влажность < 50% → ×1.1
        - Серая гниль: переувлажнение → ×1.15
        """
        humidity = conditions.get("humidity")
        overwatered = conditions.get("overwatered", False)
        
        # Фитофтороз (Phytophthora infestans) - Elansky et al., 2021
        if "фитофтороз" in disease_name.lower() and humidity:
            if humidity > 80:
                confidence *= 1.2
        
        # Мучнистая роса (Erysiphe cichoracearum) - Lebeda et al., 2022
        if "мучнистая" in disease_name.lower() and humidity:
            if humidity < 50:
                confidence *= 1.1
        
        # Серая гниль (Botrytis cinerea) - Williamson et al., 2021
        if "серая" in disease_name.lower() or "гниль" in disease_name.lower():
            if overwatered:
                confidence *= 1.15
        
        return confidence