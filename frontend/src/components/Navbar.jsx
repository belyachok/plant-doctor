import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav style={{
      backgroundColor: '#2e7d32',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem'
    }}>
      <Link to="/" style={{
        color: 'white',
        fontSize: '1.5rem',
        textDecoration: 'none',
        fontWeight: 'bold'
      }}>
        🌿 Plant Doctor
      </Link>
      
      <div style={{
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <Link to="/diagnosis" style={{
          color: 'white',
          textDecoration: 'none',
          padding: '0.5rem 1rem'
        }}>
          Диагностика
        </Link>
        
        <Link to="/encyclopedia" style={{
          color: 'white',
          textDecoration: 'none',
          padding: '0.5rem 1rem'
        }}>
          Энциклопедия
        </Link>
        
        {isAuthenticated && (
          <Link to="/history" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem'
          }}>
            История
          </Link>
        )}
        
        {isAuthenticated && user?.is_admin && (
          <Link to="/admin" style={{
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1rem'
          }}>
            Админ
          </Link>
        )}
        
        {isAuthenticated ? (
          <button onClick={handleLogout} style={{
            backgroundColor: '#c62828',
            color: 'white',
            border: 'none',
            padding: '0.5rem 1.2rem',
            borderRadius: '6px',
            cursor: 'pointer'
          }}>
            Выйти
          </button>
        ) : (
          <Link to="/login" style={{
            backgroundColor: '#1565c0',
            color: 'white',
            textDecoration: 'none',
            padding: '0.5rem 1.2rem',
            borderRadius: '6px'
          }}>
            Войти
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar