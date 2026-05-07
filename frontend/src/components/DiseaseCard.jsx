import React, { useState } from 'react'

const DiseaseCard = ({ disease, confidence, matchingSymptoms, explanation }) => {
  const [expanded, setExpanded] = useState(false)

  const getConfidenceClass = (conf) => {
    if (conf >= 70) return 'high'
    if (conf >= 50) return 'medium'
    return 'low'
  }

  return (
    <div className="disease-card">
      <div className="disease-header" onClick={() => setExpanded(!expanded)}>
        <h3>{disease.name}</h3>
        <span className={`confidence-badge ${getConfidenceClass(confidence)}`}>
          {Math.round(confidence)}%
        </span>
      </div>
      
      {expanded && (
        <div className="disease-body">
          {disease.description && (
            <p><strong>📋 Описание:</strong> {disease.description}</p>
          )}
          {disease.cause && (
            <p><strong>🔬 Причина:</strong> {disease.cause}</p>
          )}
          {disease.treatment && (
            <p><strong>💊 Лечение:</strong> {disease.treatment}</p>
          )}
          {disease.prevention && (
            <p><strong>🛡️ Профилактика:</strong> {disease.prevention}</p>
          )}
          {disease.source && (
            <p><strong>📚 Источник:</strong> {disease.source}</p>
          )}
          
          {/* ========== ДОБАВЛЕНО: ОБЪЯСНЕНИЕ ДИАГНОЗА ========== */}
          {explanation && (
            <div className="diagnosis-explanation">
              <h4>💡 Почему такой вывод:</h4>
              <p className="explanation-text">{explanation}</p>
            </div>
          )}
          
          {matchingSymptoms && matchingSymptoms.length > 0 && (
            <div className="matching-symptoms">
              <h4>🔍 Обнаруженные симптомы:</h4>
              <div className="symptom-tags">
                {matchingSymptoms.map(symptom => (
                  <span key={symptom.id} className="symptom-tag">
                    {symptom.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DiseaseCard