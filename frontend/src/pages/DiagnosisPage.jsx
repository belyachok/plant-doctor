import React, { useState, useEffect } from 'react'
import { getPlants, getSymptomsByPlant } from '../api/plants'
import { diagnose } from '../api/diagnosis'
import SymptomCheckbox from '../components/SymptomCheckbox'
import DiseaseCard from '../components/DiseaseCard'

const DiagnosisPage = () => {
  const [plants, setPlants] = useState([])
  const [selectedPlant, setSelectedPlant] = useState(null)
  const [symptoms, setSymptoms] = useState([])
  const [selectedSymptoms, setSelectedSymptoms] = useState({})
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingPlants, setLoadingPlants] = useState(true)

  // Загрузка списка растений при монтировании
  useEffect(() => {
    const loadPlants = async () => {
      try {
        const data = await getPlants()
        setPlants(data)
      } catch (error) {
        console.error('Ошибка загрузки растений:', error)
      } finally {
        setLoadingPlants(false)
      }
    }
    loadPlants()
  }, [])

  // Загрузка симптомов при выборе растения
  const handlePlantChange = async (e) => {
    const plantId = parseInt(e.target.value)
    const plant = plants.find(p => p.id === plantId)
    setSelectedPlant(plant)
    setSelectedSymptoms({})
    setResults([])
    
    if (plantId) {
      try {
        const data = await getSymptomsByPlant(plantId)
        setSymptoms(data)
      } catch (error) {
        console.error('Ошибка загрузки симптомов:', error)
      }
    } else {
      setSymptoms([])
    }
  }

  // Обработка выбора симптома
  const handleSymptomChange = (symptomId, checked) => {
    setSelectedSymptoms(prev => ({
      ...prev,
      [symptomId]: checked
    }))
  }

  // Обработка изменения условий
  const handleConditionChange = (e) => {
    const { name, value, type, checked } = e.target
    setConditions(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // Запуск диагностики
  const handleDiagnose = async () => {
      if (!selectedPlant) return
      const symptomIds = Object.keys(selectedSymptoms).filter(id => selectedSymptoms[id]).map(id => parseInt(id))
      if (symptomIds.length === 0) {
          alert('Выберите хотя бы один симптом')
          return
      }
      setLoading(true)
      try {
          const conditionsData = {
              location: conditions.location || null,
              soil: conditions.soil || null,
              light: conditions.light || null,
              humidity: conditions.humidity ? parseFloat(conditions.humidity) : null,
              temperature: conditions.temperature ? parseFloat(conditions.temperature) : null,
              overwatered: conditions.overwatered
          }
          const data = await diagnose(selectedPlant.id, symptomIds, conditionsData)
          setResults(data)
      } catch (error) {
          console.error('Ошибка диагностики:', error)
          alert('Ошибка при диагностике')
      } finally {
          setLoading(false)
      }
  
    
    setLoading(true)
    try {
      const conditionsData = {
        humidity: conditions.humidity ? parseFloat(conditions.humidity) : null,
        temperature: conditions.temperature ? parseFloat(conditions.temperature) : null,
        overwatered: conditions.overwatered
      }
      
      const data = await diagnose(selectedPlant.id, symptomIds, conditionsData)
      setResults(data)
    } catch (error) {
      console.error('Ошибка диагностики:', error)
      alert('Произошла ошибка при диагностике')
    } finally {
      setLoading(false)
    }
  }
  const [conditions, setConditions] = useState({
      location: '',
      soil: '',
      light: '',
      humidity: '',
      temperature: '',
      overwatered: false
  })
  // Группировка симптомов по категориям
  const symptomsByCategory = symptoms.reduce((acc, symptom) => {
    const category = symptom.category || 'другое'
    if (!acc[category]) acc[category] = []
    acc[category].push(symptom)
    return acc
  }, {})

  const categoryNames = {
    'листья': '🍃 Листья',
    'стебель': '🌿 Стебель',
    'плоды': '🍎 Плоды',
    'общее': '🌱 Общее состояние',
    'вредители': '🐛 Вредители',
    'другое': '📌 Другое'
  }

  return (
    <div className="diagnosis-page">
      <h1>Диагностика болезней растений</h1>
      
      {/* Шаг 1: Выбор растения */}
      <div className="diagnosis-section">
        <h2>Шаг 1: Выберите растение</h2>
        <select 
          onChange={handlePlantChange} 
          value={selectedPlant?.id || ''}
          disabled={loadingPlants}
          className="plant-select"
        >
          <option value="">-- Выберите растение --</option>
          {plants.map(plant => (
            <option key={plant.id} value={plant.id}>
              {plant.name}
            </option>
          ))}
        </select>
      </div>
      
      {/* Шаг 2: Выбор симптомов */}
      {selectedPlant && symptoms.length > 0 && (
        <div className="diagnosis-section">
          <h2>Шаг 2: Отметьте наблюдаемые симптомы</h2>
          <div className="symptoms-container">
            {Object.entries(symptomsByCategory).map(([category, categorySymptoms]) => (
              <div key={category} className="symptom-category">
                <h3>{categoryNames[category] || category}</h3>
                <div className="symptoms-grid">
                  {categorySymptoms.map(symptom => (
                    <SymptomCheckbox
                      key={symptom.id}
                      symptom={symptom}
                      isChecked={!!selectedSymptoms[symptom.id]}
                      onChange={handleSymptomChange}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Шаг 3: Условия окружающей среды */}
      {selectedPlant && symptoms.length > 0 && (
        <div className="diagnosis-section">
          <h2>Шаг 3: Укажите условия (опционально)</h2>
          <div className="conditions-form">
            <div className="form-group">
              <label>Влажность воздуха (%)</label>
              <input
                type="number"
                name="humidity"
                value={conditions.humidity}
                onChange={handleConditionChange}
                min="0"
                max="100"
                placeholder="например: 75"
              />
            </div>
            <div className="form-group">
              <label>Температура (°C)</label>
              <input
                type="number"
                name="temperature"
                value={conditions.temperature}
                onChange={handleConditionChange}
                placeholder="например: 22"
              />
            </div>
            <div className="form-group">
                <label>Место посадки</label>
                <select name="location" value={conditions.location} onChange={handleConditionChange}>
                    <option value="">Не указано</option>
                    <option value="Открытый грунт">Открытый грунт</option>
                    <option value="Теплица">Теплица</option>
                    <option value="Домашний">Домашний</option>
                </select>
            </div>
            <div className="form-group">
                <label>Тип почвы</label>
                <select name="soil" value={conditions.soil} onChange={handleConditionChange}>
                    <option value="">Не указано</option>
                    <option value="Чернозем">Чернозем</option>
                    <option value="Глинистая">Глинистая</option>
                    <option value="Песчаная">Песчаная</option>
                    <option value="Торфяная">Торфяная</option>
                </select>
            </div>
            <div className="form-group">
                <label>Освещённость</label>
                <select name="light" value={conditions.light} onChange={handleConditionChange}>
                    <option value="">Не указано</option>
                    <option value="Яркое солнце">Яркое солнце</option>
                    <option value="Рассеянный свет">Рассеянный свет</option>
                    <option value="Тень">Тень</option>
                </select>
            </div>
            <div className="form-group checkbox">
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  name="overwatered"
                  checked={conditions.overwatered}
                  onChange={handleConditionChange}
                  style={{
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer'
                  }}
                />
                <span style={{
                  fontSize: '1rem',
                  color: '#333'
                }}>
                  Переувлажнение почвы
                </span>
              </label>
            </div>
          </div>
        </div>
      )}
      
      {/* Кнопка диагностики */}
      {selectedPlant && symptoms.length > 0 && (
        <button 
          onClick={handleDiagnose} 
          disabled={loading}
          className="diagnose-btn"
        >
          {loading ? 'Проводится анализ...' : '🔬 Провести диагностику'}
        </button>
      )}
      
      {/* Результаты диагностики */}
      {results.length > 0 && (
        <div className="results-section">
          <h2>Результаты диагностики</h2>
          <div className="results-grid">
            {results.map((result, index) => (
              <DiseaseCard
                key={index}
                disease={result.disease}
                confidence={result.confidence}
                matchingSymptoms={result.matching_symptoms}
                explanation={result.explanation}   
              />
            ))}
          </div>
        </div>
      )}
      
      {results.length === 0 && selectedPlant && !loading && (
        <div className="no-results">
          <p>По выбранным симптомам не найдено заболеваний</p>
          <p>Попробуйте выбрать другие симптомы или обратитесь к специалисту</p>
        </div>
      )}
    </div>
  )
}

export default DiagnosisPage