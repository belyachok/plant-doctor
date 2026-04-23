import apiClient from './client'

export const getPlants = async () => {
  const response = await apiClient.get('/plants')
  return response.data
}

export const getPlantById = async (id) => {
  const response = await apiClient.get(`/plants/${id}`)
  return response.data
}

export const getSymptomsByPlant = async (plantId) => {
  const response = await apiClient.get(`/plants/${plantId}/symptoms`)
  return response.data
}

export const createPlant = async (plantData) => {
  const response = await apiClient.post('/admin/plants', plantData)
  return response.data
}

export const updatePlant = async (id, plantData) => {
  const response = await apiClient.put(`/admin/plants/${id}`, plantData)
  return response.data
}

export const deletePlant = async (id) => {
  const response = await apiClient.delete(`/admin/plants/${id}`)
  return response.data
}