import { useEffect, useState } from 'react'
import { Wind, Thermometer, Eye, Droplets, Cloud, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../lib/api'
import { AQI_COLOR } from '../lib/constants'
import styles from './EnvironmentBanner.module.css'

// Simulated fallback so the banner always shows even without a real API key
const SIMULATED = {
  aqi: 78,
  category: 'Moderate',
  simulated: true,
  weather: {
    temperature: '29.4',
    feelsLike: '31.2',
    humidity: 58,
    windSpeed: '12.3',
    condition: 'Partly Cloudy',
    visibility: 9,
    risk: 'low',
    simulated: true,
  },
}

export default function EnvironmentBanner() {
  const [data, setData]       = useState(null)
  const [weather, setWeather] = useState(null)
  const [visible, setVisible] = useState(true)
  const [loading, setLoading] = useState(true)

  const fetch = () => {
    setLoading(true)
    const lat = 12.9716
    const lng = 77.5946
    Promise.all([
      api.get(`/environment/aqi?lat=${lat}&lng=${lng}`).catch(() => null),
      api.get(`/environment/weather?lat=${lat}&lng=${lng}`).catch(() => null),
    ]).then(([aqiRes, weatherRes]) => {
      setData(aqiRes?.data ?? { ...SIMULATED, aqi: SIMULATED.aqi, category: SIMULATED.category, simulated: true })
      setWeather(weatherRes?.data ?? SIMULATED.weather)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [])

  // Always show banner (use simulated data if API fails)
  const aqi = data?.aqi ?? SIMULATED.aqi
  const category = data?.category ?? SIMULATED.category
  const aqiColor = AQI_COLOR(aqi)
  const w = weather ?? SIMULATED.weather
  const isSimulated = data?.simulated || weather?.simulated

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={styles.banner}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className={styles.inner}>
            {/* AQI */}
            <div className={styles.item}>
              <Wind size={13} style={{ color: aqiColor }} />
              <span style={{ color: aqiColor, fontWeight: 700 }}>AQI {loading ? '—' : aqi}</span>
              <span className={styles.label}>{loading ? 'Loading…' : category}</span>
              {isSimulated && !loading && <span className={styles.sim}>sim</span>}
            </div>

            <div className={styles.sep} />

            {/* Temperature */}
            <div className={styles.item}>
              <Thermometer size={13} style={{ color: '#f59e0b' }} />
              <span className={styles.value}>{loading ? '—' : `${parseFloat(w.temperature).toFixed(0)}°C`}</span>
              <span className={styles.label}>Feels {loading ? '—' : `${parseFloat(w.feelsLike).toFixed(0)}°`}</span>
            </div>

            <div className={styles.sep} />

            {/* Humidity */}
            <div className={styles.item}>
              <Droplets size={13} style={{ color: '#06b6d4' }} />
              <span className={styles.value}>{loading ? '—' : `${w.humidity}%`}</span>
              <span className={styles.label}>Humidity</span>
            </div>

            <div className={styles.sep} />

            {/* Condition */}
            <div className={styles.item}>
              <Cloud size={13} style={{ color: '#94a3b8' }} />
              <span className={styles.value}>{loading ? '—' : w.condition}</span>
              <span className={`${styles.riskBadge} ${styles[`risk_${w.risk}`]}`}>
                {loading ? '' : `${w.risk} risk`}
              </span>
            </div>

            {/* Visibility (desktop only) */}
            {w.visibility && !loading && (
              <>
                <div className={`${styles.sep} ${styles.hideSmall}`} />
                <div className={`${styles.item} ${styles.hideSmall}`}>
                  <Eye size={13} style={{ color: '#8b5cf6' }} />
                  <span className={styles.value}>{w.visibility} km</span>
                  <span className={styles.label}>Visibility</span>
                </div>
              </>
            )}

            {/* Refresh */}
            <button
              className={styles.refreshBtn}
              onClick={fetch}
              title="Refresh environmental data"
              disabled={loading}
            >
              <RefreshCw size={11} className={loading ? styles.spin : ''} />
            </button>

            <button className={styles.closeBtn} onClick={() => setVisible(false)}>×</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
