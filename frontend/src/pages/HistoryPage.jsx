import React, { useState, useEffect } from 'react'
import { getHistory } from '../api/diagnosis'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

const HistoryPage = () => {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (isAuthenticated) {
      loadHistory()
    }
  }, [isAuthenticated])

  const loadHistory = async () => {
    try {
      const data = await getHistory()
      setHistory(data)
    } catch (error) {
      console.error('Ошибка загрузки истории:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return <div className="loading">Загрузка...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />
  }

  if (loading) {
    return <div className="loading">Загрузка истории...</div>
  }

  if (history.length === 0) {
    return (
      <div className="history-page">
        <h1>История консультаций</h1>
        <div className="empty-history">
          <p>У вас пока нет сохраненных консультаций</p>
          <p>Пройдите диагностику, чтобы она сохранилась в истории</p>
        </div>
      </div>
    )
  }

  const getConfidenceClass = (confidence) => {
    if (confidence >= 70) return 'high'
    if (confidence >= 50) return 'medium'
    return 'low'
  }

  return (
    <div className="history-page">
      <h1>История консультаций</h1>
      
      <div className="history-list">
        {history.map(item => (
          <div key={item.id} className="history-item">
            <div 
              className="history-header"
              onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
            >
              <div className="history-info">
                <span className="history-date">
                  {new Date(item.created_at).toLocaleString('ru-RU')}
                </span>
                <span className="history-plant">{item.plant.name}</span>
                {item.result_disease && (
                  <span className={`history-confidence ${getConfidenceClass(item.confidence)}`}>
                    {Math.round(item.confidence)}%
                  </span>
                )}
              </div>
              <span className="expand-icon">
                {expandedId === item.id ? '▲' : '▼'}
              </span>
            </div>
            
            {expandedId === item.id && (
              <div className="history-details">
                {item.result_disease ? (
                  <>
                    <h3>Диагноз: {item.result_disease.name}</h3>
                    <p><strong>Описание:</strong> {item.result_disease.description}</p>
                    <p><strong>Причина:</strong> {item.result_disease.cause}</p>
                    <p><strong>Лечение:</strong> {item.result_disease.treatment}</p>
                    <p><strong>Профилактика:</strong> {item.result_disease.prevention}</p>
                    {item.result_disease.source && (
                      <p><strong>Источник:</strong> {item.result_disease.source}</p>
                    )}
                  </>
                ) : (
                  <p>Диагноз не был определен</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default HistoryPage