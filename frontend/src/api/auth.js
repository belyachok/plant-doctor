import apiClient from './client'

export const register = async (username, email, password) => {
  const response = await apiClient.post('/register', {
    username,
    email,
    password,
  })
  return response.data
}

export const login = async (username, password) => {
  const formData = new FormData()
  formData.append('username', username)
  formData.append('password', password)
  
  const response = await apiClient.post('/token', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  })
  
  if (response.data.access_token) {
    localStorage.setItem('access_token', response.data.access_token)
  }
  return response.data
}

export const logout = () => {
  localStorage.removeItem('access_token')
}

export const getCurrentUser = async () => {
  const response = await apiClient.get('/users/me')
  return response.data
}

export const isAuthenticated = () => {
  return !!localStorage.getItem('access_token')
}