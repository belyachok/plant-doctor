import React from 'react'

const SymptomCheckbox = ({ symptom, isChecked, onChange }) => {
  return (
    <label className="symptom-checkbox">
      <input
        type="checkbox"
        checked={isChecked}
        onChange={(e) => onChange(symptom.id, e.target.checked)}
      />
      <span className="symptom-name">{symptom.name}</span>
      {symptom.description && (
        <span className="symptom-desc">{symptom.description}</span>
      )}
    </label>
  )
}

export default SymptomCheckbox