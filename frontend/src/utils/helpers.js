export const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const getConfidenceLevel = (confidence) => {
  if (confidence >= 70) return 'high'
  if (confidence >= 50) return 'medium'
  return 'low'
}

export const getConfidenceText = (confidence) => {
  if (confidence >= 70) return 'Высокая вероятность'
  if (confidence >= 50) return 'Средняя вероятность'
  return 'Низкая вероятность'
}