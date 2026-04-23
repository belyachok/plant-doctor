#!/usr/bin/env python
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import engine, SessionLocal
from app.models.models import Base, Plant, Symptom, Disease, User, plant_disease, disease_symptom

def get_password_simple(password: str) -> str:
    """Временная функция без bcrypt"""
    return f"simple_hash_{password}"

def init_db():
    print("Создание таблиц...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # 1. Добавление растений
        print("Добавление растений...")
        plants = [
            Plant(name="Томат", latin_name="Solanum lycopersicum", 
                  description="Овощная культура семейства пасленовых", 
                  care_tips="Регулярный полив, подкормка, пасынкование"),
            Plant(name="Огурец", latin_name="Cucumis sativus",
                  description="Овощная культура семейства тыквенных",
                  care_tips="Обильный полив, теплолюбив, требует опоры"),
            Plant(name="Перец", latin_name="Capsicum annuum",
                  description="Овощная культура семейства пасленовых",
                  care_tips="Умеренный полив, теплолюбив"),
            Plant(name="Картофель", latin_name="Solanum tuberosum",
                  description="Овощная культура семейства пасленовых",
                  care_tips="Окучивание, защита от колорадского жука"),
            Plant(name="Яблоня", latin_name="Malus domestica",
                  description="Плодовое дерево семейства розовых",
                  care_tips="Обрезка, побелка стволов, подкормка"),
        ]
        db.add_all(plants)
        db.flush()
        
        # 2. Добавление симптомов
        print("Добавление симптомов...")
        symptoms = [
            Symptom(name="Коричневые пятна на листьях", 
                    description="Темно-коричневые или бурые пятна различной формы",
                    category="листья"),
            Symptom(name="Белый налет на листьях",
                    description="Мучнистый белый налет на поверхности листьев",
                    category="листья"),
            Symptom(name="Пожелтение листьев",
                    description="Листья теряют зеленый цвет, желтеют",
                    category="листья"),
            Symptom(name="Скручивание листьев",
                    description="Листья скручиваются в трубочку или лодочку",
                    category="листья"),
            Symptom(name="Пятна на плодах",
                    description="Темные или светлые пятна на плодах",
                    category="плоды"),
            Symptom(name="Гниль плодов",
                    description="Размягчение и загнивание плодов",
                    category="плоды"),
            Symptom(name="Увядание растения",
                    description="Растение теряет тургор, поникает",
                    category="общее"),
            Symptom(name="Мелкие насекомые на листьях",
                    description="Наличие мелких насекомых (тля, клещи)",
                    category="вредители"),
        ]
        db.add_all(symptoms)
        db.flush()
        
        # 3. Добавление болезней
        print("Добавление болезней...")
        diseases = [
            Disease(
                name="Фитофтороз",
                description="Грибковое заболевание, поражающее листья, стебли и плоды",
                cause="Гриб Phytophthora infestans, распространяется с каплями воды",
                treatment="Обработка бордоской жидкостью, препаратами Ридомил Голд, Танос",
                prevention="Севооборот, удаление пораженных листьев, профилактические обработки",
                source="Elansky et al., 2021"
            ),
            Disease(
                name="Мучнистая роса",
                description="Грибковое заболевание с белым мучнистым налетом",
                cause="Гриб Erysiphe cichoracearum, развивается при сухой погоде",
                treatment="Обработка серосодержащими препаратами (Тиовит Джет, Топаз)",
                prevention="Проветривание, умеренный полив, устойчивые сорта",
                source="Lebeda et al., 2022"
            ),
            Disease(
                name="Тля",
                description="Мелкое насекомое-вредитель, высасывает соки растений",
                cause="Насекомые семейства Aphididae, переносятся муравьями",
                treatment="Обработка инсектицидами (Актара, Фитоверм, Искра)",
                prevention="Привлечение божьих коровок, опрыскивание мыльным раствором",
                source="Blackman & Eastop, 2023"
            ),
        ]
        db.add_all(diseases)
        db.flush()
        
        # 4. Связи растений и болезней
        print("Связывание растений и болезней...")
        plant_dict = {p.name: p for p in plants}
        disease_dict = {d.name: d for d in diseases}
        
        for plant_name in ["Томат", "Картофель"]:
            db.execute(plant_disease.insert().values(
                plant_id=plant_dict[plant_name].id,
                disease_id=disease_dict["Фитофтороз"].id
            ))
        
        for plant_name in ["Огурец", "Яблоня"]:
            db.execute(plant_disease.insert().values(
                plant_id=plant_dict[plant_name].id,
                disease_id=disease_dict["Мучнистая роса"].id
            ))
        
        for plant_name in ["Томат", "Огурец", "Перец", "Яблоня"]:
            db.execute(plant_disease.insert().values(
                plant_id=plant_dict[plant_name].id,
                disease_id=disease_dict["Тля"].id
            ))
        
        # 5. Связи болезней и симптомов с весами
        print("Связывание болезней с симптомами...")
        symptom_dict = {s.name: s for s in symptoms}
        
        # Фитофтороз
        disease = disease_dict["Фитофтороз"]
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Коричневые пятна на листьях"].id,
            weight=1.0
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Пятна на плодах"].id,
            weight=0.9
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Увядание растения"].id,
            weight=0.7
        ))
        
        # Мучнистая роса
        disease = disease_dict["Мучнистая роса"]
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Белый налет на листьях"].id,
            weight=1.0
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Скручивание листьев"].id,
            weight=0.8
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Пожелтение листьев"].id,
            weight=0.6
        ))
        
        # Тля
        disease = disease_dict["Тля"]
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Мелкие насекомые на листьях"].id,
            weight=1.0
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Скручивание листьев"].id,
            weight=0.8
        ))
        db.execute(disease_symptom.insert().values(
            disease_id=disease.id,
            symptom_id=symptom_dict["Пожелтение листьев"].id,
            weight=0.6
        ))
        
        # 6. Создание администратора (без bcrypt)
        print("Создание администратора...")
        from app.core.security import get_password_hash

        admin_user = User(
            username="admin",
            email="admin@plant-doctor.com",
            hashed_password=get_password_hash("admin123"),
            is_admin=True
        )
        db.add(admin_user)
        
        db.commit()
        print("База данных успешно инициализирована!")
        print("\nДанные для входа администратора:")
        print("  Логин: admin")
        print("  Пароль: admin123")
        
    except Exception as e:
        print(f"Ошибка при инициализации: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_db()