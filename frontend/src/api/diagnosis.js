import apiClient from './client'

export const diagnose = async (plantId, symptomIds, conditions = {}) => {
  const response = await apiClient.post('/diagnose', {
    plant_id: plantId,
    symptom_ids: symptomIds,
    conditions: conditions,
  })
  return response.data
}

export const getHistory = async () => {
  const response = await apiClient.get('/history')
  return response.data
}