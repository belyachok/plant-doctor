import React, { useState, useEffect } from 'react'
import { getPlants } from '../api/plants'

const EncyclopediaPage = () => {
  const [plants, setPlants] = useState([])
  const [diseases, setDiseases] = useState([])
  const [symptoms, setSymptoms] = useState([])
  const [activeTab, setActiveTab] = useState('plants')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const plantsData = await getPlants()
        setPlants(plantsData)
        
        // Загружаем болезни
        const token = localStorage.getItem('access_token')
        const diseasesRes = await fetch('http://localhost:8000/diseases', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        })
        if (diseasesRes.ok) {
          const diseasesData = await diseasesRes.json()
          setDiseases(diseasesData)
        }
        
        // Загружаем симптомы
        const symptomsRes = await fetch('http://localhost:8000/symptoms', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        })
        if (symptomsRes.ok) {
          const symptomsData = await symptomsRes.json()
          setSymptoms(symptomsData)
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) {
    return <div className="loading">Загрузка...</div>
  }

  return (
    <div className="encyclopedia-page">
      <h1>Энциклопедия</h1>
      
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '2rem',
        borderBottom: '1px solid #ddd',
        paddingBottom: '0.5rem'
      }}>
        <button onClick={() => setActiveTab('plants')} style={{
          padding: '0.5rem 1.5rem',
          backgroundColor: activeTab === 'plants' ? '#2e7d32' : '#f0f0f0',
          color: activeTab === 'plants' ? 'white' : '#333',
          border: 'none',
          borderRadius: '8px 8px 0 0',
          cursor: 'pointer',
          fontSize: '1rem'
        }}>🌿 Растения</button>
        
        <button onClick={() => setActiveTab('diseases')} style={{
          padding: '0.5rem 1.5rem',
          backgroundColor: activeTab === 'diseases' ? '#2e7d32' : '#f0f0f0',
          color: activeTab === 'diseases' ? 'white' : '#333',
          border: 'none',
          borderRadius: '8px 8px 0 0',
          cursor: 'pointer',
          fontSize: '1rem'
        }}>🦠 Болезни</button>
        
        <button onClick={() => setActiveTab('symptoms')} style={{
          padding: '0.5rem 1.5rem',
          backgroundColor: activeTab === 'symptoms' ? '#2e7d32' : '#f0f0f0',
          color: activeTab === 'symptoms' ? 'white' : '#333',
          border: 'none',
          borderRadius: '8px 8px 0 0',
          cursor: 'pointer',
          fontSize: '1rem'
        }}>🔍 Симптомы</button>
      </div>
      
      {/* Растения */}
      {activeTab === 'plants' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {plants.map(plant => (
            <div key={plant.id} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <h3 style={{ color: '#2e7d32', marginBottom: '0.5rem' }}>{plant.name}</h3>
              {plant.latin_name && <p style={{ color: '#666', fontStyle: 'italic', marginBottom: '0.5rem' }}>{plant.latin_name}</p>}
              {plant.description && <p style={{ marginBottom: '0.5rem' }}>{plant.description}</p>}
              {plant.care_tips && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Советы по уходу:</strong>
                  <p style={{ marginTop: '0.25rem' }}>{plant.care_tips}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {/* Болезни */}
      {activeTab === 'diseases' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {diseases.map(disease => (
            <div key={disease.id} style={{ backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <h3 style={{ color: '#c62828', marginBottom: '0.5rem' }}>{disease.name}</h3>
              {disease.description && <p style={{ marginBottom: '0.5rem' }}>{disease.description}</p>}
              {disease.cause && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Причина:</strong>
                  <p style={{ marginTop: '0.25rem' }}>{disease.cause}</p>
                </div>
              )}
              {disease.treatment && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Лечение:</strong>
                  <p style={{ marginTop: '0.25rem' }}>{disease.treatment}</p>
                </div>
              )}
              {disease.prevention && (
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Профилактика:</strong>
                  <p style={{ marginTop: '0.25rem' }}>{disease.prevention}</p>
                </div>
              )}
              {disease.source && <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#666' }}>Источник: {disease.source}</p>}
            </div>
          ))}
        </div>
      )}
      
      {/* Симптомы */}
      {activeTab === 'symptoms' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {symptoms.map(symptom => (
            <div key={symptom.id} style={{ backgroundColor: 'white', borderRadius: '8px', padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
              <h4 style={{ color: '#ff9800', marginBottom: '0.25rem' }}>{symptom.name}</h4>
              {symptom.category && <span style={{ fontSize: '0.75rem', color: '#666', backgroundColor: '#f0f0f0', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{symptom.category}</span>}
              {symptom.description && <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>{symptom.description}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default EncyclopediaPage