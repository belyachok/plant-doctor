from sqlalchemy.orm import Session
from ..models.models import Plant, Symptom, disease_symptom

class InferenceEngine:
    """
    Механизм логического вывода экспертной системы.
    """

    def __init__(self, db: Session):
        self.db = db

    def diagnose(self, plant_id: int, symptom_ids: list, conditions: dict = None):
        if conditions is None:
            conditions = {}
        plant = self.db.query(Plant).filter(Plant.id == plant_id).first()
        if not plant:
            return []

        results = []
        for disease in plant.diseases:
            symptom_weights = self.db.query(disease_symptom).filter(
                disease_symptom.c.disease_id == disease.id
            ).all()
            if not symptom_weights:
                continue

            total_weight = sum(sw.weight for sw in symptom_weights)
            matched_weight = 0.0
            matching_symptoms = []
            for sw in symptom_weights:
                if sw.symptom_id in symptom_ids:
                    symptom = self.db.query(Symptom).filter(Symptom.id == sw.symptom_id).first()
                    if symptom:
                        matched_weight += sw.weight
                        matching_symptoms.append(symptom)

            if total_weight > 0:
                confidence = (matched_weight / total_weight) * 100
            else:
                confidence = 0

            confidence = self._apply_environmental_factors(disease.name, confidence, conditions)
            confidence = min(confidence, 100.0)

            if confidence >= 30 and matching_symptoms:
                results.append({
                    "disease": disease,
                    "confidence": round(confidence, 1),
                    "matching_symptoms": matching_symptoms
                })

        # Внутри diagnose, после вычисления confidence:
        matching_symptoms_names = [s.name for s in matching_symptoms]
        explanation = f"Совпало {len(matching_symptoms)} из {len(disease.symptoms)} симптомов (вес {matched_weight:.1f} из {total_weight:.1f})."
        if conditions.get("humidity") and conditions.get("humidity") > 80 and "фитофтороз" in disease.name.lower():
            explanation += " Повышенная влажность способствует развитию фитофтороза."
        if conditions.get("light") == "Тень" and "мучнистая" in disease.name.lower():
            explanation += " Недостаток освещения повышает риск мучнистой росы."

        results.append({
            "disease": disease,
            "confidence": round(confidence, 1),
            "matching_symptoms": matching_symptoms,
            "explanation": explanation   # ← добавить
        })
        results.sort(key=lambda x: x["confidence"], reverse=True)
        return results

    def _apply_environmental_factors(self, disease_name: str, confidence: float, conditions: dict) -> float:
        humidity = conditions.get("humidity")
        overwatered = conditions.get("overwatered", False)
        location = conditions.get("location")
        soil = conditions.get("soil")
        light = conditions.get("light")

        if "фитофтороз" in disease_name.lower():
            if humidity and humidity > 80:
                confidence *= 1.2
            if location == "Теплица":
                confidence *= 1.1
            if overwatered:
                confidence *= 1.1

        if "мучнистая" in disease_name.lower():
            if humidity and humidity < 50:
                confidence *= 1.1
            if light == "Тень":
                confidence *= 1.15

        if "гниль" in disease_name.lower():
            if overwatered:
                confidence *= 1.15
            if soil in ["Глинистая", "Торфяная"]:
                confidence *= 1.1

        return confidence