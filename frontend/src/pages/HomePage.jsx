import React from 'react'
import { Link } from 'react-router-dom'

const HomePage = () => {
  return (
    <div className="home-page">
      <section className="hero">
        <h1>🌿 Plant Doctor</h1>
        <p>Экспертная система для диагностики болезней растений</p>
        <Link to="/diagnosis" className="btn-primary">
          Начать диагностику
        </Link>
      </section>

      <section className="features">
        <h2>Возможности системы</h2>
        <div className="features-grid">
          <div className="feature-card">
            <h3>🔍 Точная диагностика</h3>
            <p>На основе взвешенной модели симптомов с учетом условий окружающей среды</p>
          </div>
          <div className="feature-card">
            <h3>📋 Персональные рекомендации</h3>
            <p>Индивидуальные советы по лечению и уходу для вашего растения</p>
          </div>
          <div className="feature-card">
            <h3>📚 Энциклопедия</h3>
            <p>Подробная информация о растениях, болезнях и симптомах</p>
          </div>
          <div className="feature-card">
            <h3>📜 История консультаций</h3>
            <p>Сохранение всех диагнозов для отслеживания состояния растений</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage