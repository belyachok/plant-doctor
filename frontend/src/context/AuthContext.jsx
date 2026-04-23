import React, { createContext, useState, useContext, useEffect } from 'react'
import { getCurrentUser, isAuthenticated, login as apiLogin, register as apiRegister, logout as apiLogout } from '../api/auth'

// Создаем контекст
const AuthContext = createContext()

// Хук для использования контекста
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

// Провайдер аутентификации
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Загрузка пользователя при монтировании
  useEffect(() => {
    const loadUser = async () => {
      if (isAuthenticated()) {
        try {
          const userData = await getCurrentUser()
          setUser(userData)
        } catch (err) {
          console.error('Ошибка загрузки пользователя:', err)
          apiLogout()
        }
      }
      setLoading(false)
    }
    loadUser()
  }, [])

  // Функция входа
  const login = async (username, password) => {
    setError(null)
    setLoading(true)
    try {
      const tokenData = await apiLogin(username, password)
      const userData = await getCurrentUser()
      setUser(userData)
      return { success: true, user: userData }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Ошибка входа'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  // Функция регистрации
  const register = async (username, email, password) => {
    setError(null)
    setLoading(true)
    try {
      await apiRegister(username, email, password)
      // После регистрации автоматически входим
      return await login(username, password)
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Ошибка регистрации'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  // Функция выхода
  const logout = () => {
    apiLogout()
    setUser(null)
    setError(null)
  }

  // Обновление данных пользователя
  const refreshUser = async () => {
    if (isAuthenticated()) {
      try {
        const userData = await getCurrentUser()
        setUser(userData)
      } catch (err) {
        console.error('Ошибка обновления пользователя:', err)
      }
    }
  }

  // Значения для контекста
  const value = {
    user,
    setUser,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext