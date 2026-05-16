import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import { getPlants, createPlant, deletePlant } from '../api/plants'

const AdminPage = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [plants, setPlants] = useState([])
  const [diseases, setDiseases] = useState([])
  const [symptoms, setSymptoms] = useState([])
  const [users, setUsers] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('plants')
  const [showForm, setShowForm] = useState(false)
  const [allSymptoms, setAllSymptoms] = useState([])
  
  // Формы
  const [plantForm, setPlantForm] = useState({ name: '', latin_name: '', description: '', care_tips: '' })
  const [diseaseForm, setDiseaseForm] = useState({ 
    name: '', description: '', cause: '', treatment: '', prevention: '', source: '',
    plant_ids: [], symptom_weights: {}
  })
  const [symptomForm, setSymptomForm] = useState({ name: '', description: '', category: 'листья' })

  const token = localStorage.getItem('access_token')
  const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }

  // Загрузка данных
  useEffect(() => {
    if (user?.is_admin) {
      loadPlants()
      loadDiseases()
      loadSymptoms()
      loadUsers()
      loadAnalytics()
      loadAllSymptoms()
    }
  }, [user])

  const loadPlants = async () => { try { const data = await getPlants(); setPlants(data) } catch(e) { console.error(e) } finally { setLoading(false) } }
  const loadDiseases = async () => { try { const res = await fetch('http://localhost:8000/admin/diseases', { headers }); if (res.ok) setDiseases(await res.json()) } catch(e) { console.error(e) } }
  const loadSymptoms = async () => { try { const res = await fetch('http://localhost:8000/admin/symptoms', { headers }); if (res.ok) setSymptoms(await res.json()) } catch(e) { console.error(e) } }
  const loadAllSymptoms = async () => { try { const res = await fetch('http://localhost:8000/symptoms'); if (res.ok) setAllSymptoms(await res.json()) } catch(e) { console.error(e) } }
  
  const loadUsers = async () => {
    try { const res = await fetch('http://localhost:8000/admin/users', { headers }); if (res.ok) setUsers(await res.json()) } catch(e) { console.error(e) }
  }
  
  const loadAnalytics = async () => {
    try {
      const [diagRes, consRes] = await Promise.all([
        fetch('http://localhost:8000/admin/analytics/diagnoses', { headers }),
        fetch('http://localhost:8000/admin/analytics/consultations', { headers })
      ])
      if (diagRes.ok && consRes.ok) {
        setAnalytics({ diagnoses: await diagRes.json(), consultations: await consRes.json() })
      }
    } catch(e) { console.error(e) }
  }

  // CRUD операции
  const handleDeletePlant = async (id) => { if (confirm('Удалить растение?')) { await fetch(`http://localhost:8000/admin/plants/${id}`, { method: 'DELETE', headers }); loadPlants() } }
  const handleDeleteDisease = async (id) => { if (confirm('Удалить болезнь?')) { await fetch(`http://localhost:8000/admin/diseases/${id}`, { method: 'DELETE', headers }); loadDiseases() } }
  const handleDeleteSymptom = async (id) => { if (confirm('Удалить симптом?')) { await fetch(`http://localhost:8000/admin/symptoms/${id}`, { method: 'DELETE', headers }); loadSymptoms() } }

  const handleSubmitPlant = async (e) => {
    e.preventDefault()
    const res = await fetch('http://localhost:8000/admin/plants', { method: 'POST', headers, body: JSON.stringify(plantForm) })
    if (res.ok) { setShowForm(false); setPlantForm({ name: '', latin_name: '', description: '', care_tips: '' }); loadPlants() }
    else alert('Ошибка создания')
  }

  const handleSubmitDisease = async (e) => {
    e.preventDefault()
    const res = await fetch('http://localhost:8000/admin/diseases', { method: 'POST', headers, body: JSON.stringify(diseaseForm) })
    if (res.ok) { setShowForm(false); setDiseaseForm({ name: '', description: '', cause: '', treatment: '', prevention: '', source: '', plant_ids: [], symptom_weights: {} }); loadDiseases() }
    else alert('Ошибка создания')
  }

  const handleSubmitSymptom = async (e) => {
    e.preventDefault()
    const res = await fetch('http://localhost:8000/admin/symptoms', { method: 'POST', headers, body: JSON.stringify(symptomForm) })
    if (res.ok) { setShowForm(false); setSymptomForm({ name: '', description: '', category: 'листья' }); loadSymptoms() }
    else alert('Ошибка создания')
  }

  const toggleAdmin = async (userId) => {
    const res = await fetch(`http://localhost:8000/admin/users/${userId}/toggle-admin`, { method: 'PATCH', headers })
    if (res.ok) loadUsers()
  }
  // ========== ДОБАВИТЬ ЭТИ ФУНКЦИИ ==========
  const handlePlantIdsChange = (plantId) => {
      setDiseaseForm(prev => ({
          ...prev,
          plant_ids: prev.plant_ids.includes(plantId)
              ? prev.plant_ids.filter(id => id !== plantId)
              : [...prev.plant_ids, plantId]
      }))
  }

  const handleSymptomWeightChange = (symptomId, weight) => {
      setDiseaseForm(prev => ({
          ...prev,
          symptom_weights: { ...prev.symptom_weights, [symptomId]: weight }
      }))
  }
  
  if (authLoading) return <div className="loading">Загрузка...</div>
  if (!isAuthenticated || !user?.is_admin) return <Navigate to="/" />

  return (
    <div className="admin-page">
      <h1>Административная панель</h1>
      
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem' }}>
        <button onClick={() => { setActiveTab('plants'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'plants' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'plants' ? 'white' : '#333', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>🌱 Растения</button>
        <button onClick={() => { setActiveTab('diseases'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'diseases' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'diseases' ? 'white' : '#333', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>🦠 Болезни</button>
        <button onClick={() => { setActiveTab('symptoms'); setShowForm(false) }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'symptoms' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'symptoms' ? 'white' : '#333', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>🔍 Симптомы</button>
        <button onClick={() => { setActiveTab('users'); setShowForm(false); loadUsers() }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'users' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'users' ? 'white' : '#333', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>👥 Пользователи</button>
        <button onClick={() => { setActiveTab('analytics'); setShowForm(false); loadAnalytics() }} style={{ padding: '0.5rem 1.5rem', background: activeTab === 'analytics' ? '#2e7d32' : '#f0f0f0', color: activeTab === 'analytics' ? 'white' : '#333', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>📊 Аналитика</button>
      </div>
      
      {/* РАСТЕНИЯ */}
      {activeTab === 'plants' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить растение</button>
          {showForm && (
            <form onSubmit={handleSubmitPlant} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название" value={plantForm.name} onChange={e => setPlantForm({...plantForm, name: e.target.value})} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <input name="latin_name" placeholder="Латинское название" value={plantForm.latin_name} onChange={e => setPlantForm({...plantForm, latin_name: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={plantForm.description} onChange={e => setPlantForm({...plantForm, description: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="care_tips" placeholder="Советы по уходу" value={plantForm.care_tips} onChange={e => setPlantForm({...plantForm, care_tips: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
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
      
      {/* БОЛЕЗНИ (с весами симптомов) */}
      {activeTab === 'diseases' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить болезнь</button>
          {showForm && (
            <form onSubmit={handleSubmitDisease} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название болезни" value={diseaseForm.name} onChange={e => setDiseaseForm({...diseaseForm, name: e.target.value})} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={diseaseForm.description} onChange={e => setDiseaseForm({...diseaseForm, description: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="cause" placeholder="Причина" value={diseaseForm.cause} onChange={e => setDiseaseForm({...diseaseForm, cause: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="treatment" placeholder="Лечение" value={diseaseForm.treatment} onChange={e => setDiseaseForm({...diseaseForm, treatment: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="prevention" placeholder="Профилактика" value={diseaseForm.prevention} onChange={e => setDiseaseForm({...diseaseForm, prevention: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <input name="source" placeholder="Источник" value={diseaseForm.source} onChange={e => setDiseaseForm({...diseaseForm, source: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              
              <div style={{ margin: '1rem 0' }}><strong>Растения-хозяева: </strong>
                {plants.map(p => (<label key={p.id} style={{ display: 'inline-block', marginRight: '1rem' }}><input type="checkbox" checked={diseaseForm.plant_ids.includes(p.id)} onChange={() => handlePlantIdsChange(p.id)} /> {p.name}</label>))}
              </div>
              
              <div style={{ margin: '1rem 0' }}><strong>Симптомы и их веса: </strong>
                {allSymptoms.map(s => (<div key={s.id} style={{ marginBottom: '0.5rem' }}><label><input type="checkbox" checked={!!diseaseForm.symptom_weights[s.id]} onChange={() => { const w = diseaseForm.symptom_weights[s.id] ? { ...diseaseForm.symptom_weights, [s.id]: undefined } : { ...diseaseForm.symptom_weights, [s.id]: 1.0 }; delete w[s.id]; if (!diseaseForm.symptom_weights[s.id]) w[s.id] = 1.0; setDiseaseForm({...diseaseForm, symptom_weights: w}) }} /> {s.name}</label> {diseaseForm.symptom_weights[s.id] !== undefined && (<input type="number" step="0.1" min="0" max="1" value={diseaseForm.symptom_weights[s.id]} onChange={e => handleSymptomWeightChange(s.id, parseFloat(e.target.value))} style={{ width: '70px', marginLeft: '10px' }} />)}</div>))}
              </div>
              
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
      
      {/* СИМПТОМЫ */}
      {activeTab === 'symptoms' && (
        <div>
          <button onClick={() => setShowForm(!showForm)} style={{ marginBottom: '1rem', padding: '0.5rem 1rem', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Добавить симптом</button>
          {showForm && (
            <form onSubmit={handleSubmitSymptom} style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <input name="name" placeholder="Название симптома" value={symptomForm.name} onChange={e => setSymptomForm({...symptomForm, name: e.target.value})} required style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <textarea name="description" placeholder="Описание" value={symptomForm.description} onChange={e => setSymptomForm({...symptomForm, description: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }} />
              <select name="category" value={symptomForm.category} onChange={e => setSymptomForm({...symptomForm, category: e.target.value})} style={{ display: 'block', marginBottom: '0.5rem', padding: '0.5rem', width: '100%' }}>
                <option value="листья">Листья</option><option value="стебель">Стебель</option><option value="плоды">Плоды</option><option value="общее">Общее</option><option value="вредители">Вредители</option>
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
      
      {/* ПОЛЬЗОВАТЕЛИ - исправлено: убран статус и кнопка блокировки, добавлено центрирование */}
      {activeTab === 'users' && (
        <div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ textAlign: 'center', padding: '12px' }}>ID</th>
                <th style={{ textAlign: 'center', padding: '12px' }}>Имя</th>
                <th style={{ textAlign: 'center', padding: '12px' }}>Email</th>
                <th style={{ textAlign: 'center', padding: '12px' }}>Админ</th>
                <th style={{ textAlign: 'center', padding: '12px' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ textAlign: 'center', padding: '10px' }}>{u.id}</td>
                  <td style={{ textAlign: 'center', padding: '10px' }}>{u.username}</td>
                  <td style={{ textAlign: 'center', padding: '10px' }}>{u.email}</td>
                  <td style={{ textAlign: 'center', padding: '10px' }}>
                    {u.is_admin ? '✅' : '❌'}
                  </td>
                  <td style={{ textAlign: 'center', padding: '10px' }}>
                    <button 
                      onClick={() => toggleAdmin(u.id)} 
                      style={{ 
                        padding: '0.4rem 0.8rem', 
                        background: u.is_admin ? '#ff9800' : '#2e7d32', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        cursor: 'pointer',
                        fontSize: '0.85rem'
                      }}
                    >
                      {u.is_admin ? 'Снять админа' : 'Назначить админом'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* АНАЛИТИКА - исправлено: компактные таблицы с разделителями */}
      {activeTab === 'analytics' && analytics && (
        <div>
          <h3>Топ-10 диагнозов</h3>
          <table style={{ width: '50%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ textAlign: 'left', padding: '10px', borderRight: '1px solid #ddd' }}>Болезнь</th>
                <th style={{ textAlign: 'center', padding: '10px' }}>Количество</th>
              </tr>
            </thead>
            <tbody>
              {analytics.diagnoses.map((d, idx) => (
                <tr key={d.disease} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 10px', borderRight: '1px solid #eee' }}>{d.disease}</td>
                  <td style={{ textAlign: 'center', padding: '8px 10px' }}>{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <h3>Общая статистика</h3>
          <p>Всего консультаций: <strong>{analytics.consultations.total}</strong></p>
          <div style={{ whiteSpace: 'pre-wrap' }}>
            <h2> </h2>

          </div>
          <h3>Консультации по дням</h3>
          <table style={{ width: '50%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f0f0' }}>
                <th style={{ textAlign: 'left', padding: '10px', borderRight: '1px solid #ddd' }}>Дата</th>
                <th style={{ textAlign: 'center', padding: '10px' }}>Количество</th>
              </tr>
            </thead>
            <tbody>
              {analytics.consultations.daily.map((d, idx) => (
                <tr key={d.date} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '8px 10px', borderRight: '1px solid #eee' }}>{d.date}</td>
                  <td style={{ textAlign: 'center', padding: '8px 10px' }}>{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminPage