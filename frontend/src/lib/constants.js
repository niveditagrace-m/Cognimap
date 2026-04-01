export const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0a0f1e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#080d1a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#4a7fa5' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#6b9cc7' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#4a7fa5' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#0d1f12' }] },
  { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#2d6a3f' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a2744' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#101d35' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#7494b8' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#0d2250' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#091832' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#5b96cc' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#0d1628' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#3b82f6' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#040d1a' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#1a4a6b' }] },
  { featureType: 'water', elementType: 'labels.text.stroke', stylers: [{ color: '#040d1a' }] },
]

export const LIGHT_MAP_STYLE = []

export const REPORT_ICONS = {
  pothole: '🕳️',
  damaged_road: '⚠️',
  flooding: '🌊',
  construction: '🚧',
  accident: '🚗',
  debris: '🪨',
}

export const SEVERITY_COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#8b5cf6',
}

export const AQI_COLOR = (aqi) => {
  if (aqi <= 50) return '#10b981'
  if (aqi <= 100) return '#84cc16'
  if (aqi <= 150) return '#f59e0b'
  if (aqi <= 200) return '#ef4444'
  if (aqi <= 300) return '#8b5cf6'
  return '#6b21a8'
}

export const ROUTE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
