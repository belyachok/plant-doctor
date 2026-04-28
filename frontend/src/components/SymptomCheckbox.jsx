import React from 'react'

const SymptomCheckbox = ({ symptom, isChecked, onChange }) => {
  return (
    <label style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '12px',
      marginBottom: '8px',
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    }}>
      <input
        type="checkbox"
        checked={isChecked}
        onChange={(e) => onChange(symptom.id, e.target.checked)}
        style={{
          marginTop: '2px',
          width: '18px',
          height: '18px',
          cursor: 'pointer'
        }}
      />
      <div style={{ flex: 1 }}>
        <div style={{
          fontWeight: 'bold',
          marginBottom: '4px',
          color: '#2e7d32'
        }}>
          {symptom.name}
        </div>
        {symptom.description && (
          <div style={{
            fontSize: '0.85rem',
            color: '#666',
            lineHeight: '1.4'
          }}>
            {symptom.description}
          </div>
        )}
      </div>
    </label>
  )
}

export default SymptomCheckbox