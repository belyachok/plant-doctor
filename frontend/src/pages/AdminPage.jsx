import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import { getPlants, createPlant, deletePlant } from '../api/plants'

const AdminPage = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [plants, setPlants] = useState([])
  const [diseases, setDiseases] = useState([])
  const [symptoms, setSymptoms] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('plants')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    latin_name: '',
    description: '',
    care_tips: ''
  })
  const [diseaseForm, setDiseaseForm] = useState({
    name: '',
    description: '',
    cause: '',
    treatment: '',
    prevention: '',
    source: ''
  })
  const [symptomForm, setSymptomForm] = useState({
    name: '',
    description: '',
    category: 'листья'
  })

  useEffect(() => {
    if (user?.is_admin) {
      loadPlants()
      loadDiseases()
      loadSymptoms()
    }
  }, [user])

  const loadPlants = async () => {
    try {
      const data = await getPlants()
      setPlants(data)
    } catch (error) {
      console.error('Ошибка загрузки растений:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadDiseases = async () => {
    try {
      const response = await fetch('http://localhost:8000/admin/diseases', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setDiseases(data)
      }
    } catch (error) {
      console.error('Ошибка загрузки болезней:', error)
    }
  }

  const loadSymptoms = async () => {
    try {
      const response = await fetch('http://localhost:8000/admin/symptoms', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setSymptoms(data)
      }
    } catch (error) {
      console.error('Ошибка загрузки симптомов:', error)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleDiseaseChange = (e) => {
    setDiseaseForm({
      ...diseaseForm,
      [e.target.name]: e.target.value
    })
  }

  const handleSymptomChange = (e) => {
    setSymptomForm({
      ...symptomForm,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmitPlant = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:8000/admin/plants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        setShowForm(false)
        setFormData({ name: '', latin_name: '', description: '', care_tips: '' })
        loadPlants()
      } else {
        const error = await response.json()
        alert(error.detail || 'Ошибка создания')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('Ошибка при создании растения')
    }
  }

  const handleSubmitDisease = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:8000/admin/diseases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(diseaseForm)
      })
      if (response.ok) {
        setShowForm(false)
        setDiseaseForm({ name: '', description: '', cause: '', treatment: '', prevention: '', source: '' })
        loadDiseases()
      } else {
        const error = await response.json()
        alert(error.detail || 'Ошибка создания')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('Ошибка при создании болезни')
    }
  }

  const handleSubmitSymptom = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('http://localhost:8000/admin/symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(symptomForm)
      })
      if (response.ok) {
        setShowForm(false)
        setSymptomForm({ name: '', description: '', category: 'листья' })
        loadSymptoms()
      } else {
        const error = await response.json()
        alert(error.detail || 'Ошибка создания')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('Ошибка при создании симптома')
    }
  }

  const handleDeletePlant = async (id) => {
    if (confirm('Удалить растение?')) {
      try {
        await fetch(`http://localhost:8000/admin/plants/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          }
        })
        loadPlants()
      } catch (error) {
        console.error('Ошибка удаления:', error)
      }
    }
  }

  const handleDeleteDisease = async (id) => {
    if (confirm('Удалить болезнь?')) {
      try {
        await fetch(`http://localhost:8000/admin/diseases/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          }
        })
        loadDiseases()
      } catch (error) {
        console.error('Ошибка удаления:', error)
      }
    }
  }

  const handleDeleteSymptom = async (id) => {
    if (confirm('Удалить симптом?')) {
      try {
        await fetch(`http://localhost:8000/admin/symptoms/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access_token')}`
          }
        })
        loadSymptoms()
      } catch (error) {
        console.error('Ошибка удаления:', error)
      }
    }
  }

  if (authLoading) {
    return <div className="loading">Загрузка...</div>
  }

  if (!isAuthenticated || !user?.is_admin) {
    return <Navigate to="/" />
  }

  return (
    <div className="admin-page">
      <h1>Административная панель</h1>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #ddd' }}>
        <button onClick={() => { setActiveTab('plants'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'plants' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'plants' ? 'white' : '#333', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer' }}>Растения</button>
        <button onClick={() => { setActiveTab('diseases'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'diseases' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'diseases' ? 'white' : '#333', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer' }}>Болезни</button>
        <button onClick={() => { setActiveTab('symptoms'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'symptoms' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'symptoms' ? 'white' : '#333', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer' }}>Симптомы</button>
      </div>
      
      {activeTab === 'plants' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить растение</button>
          
          {showForm && (
            <form onSubmit={handleSubmitPlant} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название" value={formData.name} onChange={handleInputChange} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <input name="latin_name" placeholder="Латинское название" value={formData.latin_name} onChange={handleInputChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={formData.description} onChange={handleInputChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="care_tips" placeholder="Советы по уходу" value={formData.care_tips} onChange={handleInputChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <button type="submit" style={{ padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Сохранить</button>
            </form>
          )}
          
          {plants.map(plant => (
            <div key={plant.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f9f9f9', marginBottom: '0.5rem', borderRadius: '4px' }}>
              <span><strong>{plant.name}</strong> {plant.latin_name && `(${plant.latin_name})`}</span>
              <button onClick={() => handleDeletePlant(plant.id)} style={{ background: '#c62828', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer' }}>Удалить</button>
            </div>
          ))}
        </div>
      )}
      
      {activeTab === 'diseases' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить болезнь</button>
          
          {showForm && (
            <form onSubmit={handleSubmitDisease} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название болезни" value={diseaseForm.name} onChange={handleDiseaseChange} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={diseaseForm.description} onChange={handleDiseaseChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="cause" placeholder="Причина" value={diseaseForm.cause} onChange={handleDiseaseChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="treatment" placeholder="Лечение" value={diseaseForm.treatment} onChange={handleDiseaseChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="prevention" placeholder="Профилактика" value={diseaseForm.prevention} onChange={handleDiseaseChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <input name="source" placeholder="Источник" value={diseaseForm.source} onChange={handleDiseaseChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <button type="submit" style={{ padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Сохранить</button>
            </form>
          )}
          
          {diseases.map(disease => (
            <div key={disease.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f9f9f9', marginBottom: '0.5rem', borderRadius: '4px' }}>
              <span><strong>{disease.name}</strong></span>
              <button onClick={() => handleDeleteDisease(disease.id)} style={{ background: '#c62828', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer' }}>Удалить</button>
            </div>
          ))}
        </div>
      )}
      
      {activeTab === 'symptoms' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить симптом</button>
          
          {showForm && (
            <form onSubmit={handleSubmitSymptom} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название симптома" value={symptomForm.name} onChange={handleSymptomChange} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={symptomForm.description} onChange={handleSymptomChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <select name="category" value={symptomForm.category} onChange={handleSymptomChange} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }}>
                <option value="листья">Листья</option>
                <option value="стебель">Стебель</option>
                <option value="плоды">Плоды</option>
                <option value="общее">Общее</option>
                <option value="вредители">Вредители</option>
              </select>
              <button type="submit" style={{ padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Сохранить</button>
            </form>
          )}
          
          {symptoms.map(symptom => (
            <div key={symptom.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f9f9f9', marginBottom: '0.5rem', borderRadius: '4px' }}>
              <span><strong>{symptom.name}</strong> <span style={{ color: '#666', fontSize: '0.8rem' }}>({symptom.category})</span></span>
              <button onClick={() => handleDeleteSymptom(symptom.id)} style={{ background: '#c62828', color: 'white', border: 'none', padding: '0.25rem 0.75rem', borderRadius: '4px', cursor: 'pointer' }}>Удалить</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminPage