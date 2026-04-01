import { motion, AnimatePresence } from 'framer-motion'
import { Wind, Thermometer, Shield, Zap, Cloud } from 'lucide-react'
import useStore from '../store/useStore'
import { AQI_COLOR } from '../lib/constants'
import styles from './MapOverlay.module.css'

export default function MapOverlay() {
  const { smartRoutes, selectedRoute, envData } = useStore()
  const route = smartRoutes[selectedRoute] || smartRoutes[0]

  const aqi = route?.aqi ?? envData?.aqi
  const safetyScore = route?.safetyScore
  const overallScore = route?.overallScore
  const ecoScore = route?.ecoScore

  const hasData = (route || envData) && (aqi !== undefined || safetyScore !== undefined)
  if (!hasData) return null

  const aqiColor = AQI_COLOR(aqi ?? 0)

  return (
    <AnimatePresence>
      <motion.div
        className={styles.overlay}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {aqi !== undefined && (
          <div className={styles.chip} style={{ borderColor: `${aqiColor}40` }}>
            <Wind size={12} style={{ color: aqiColor }} />
            <span style={{ color: aqiColor, fontWeight: 700 }}>AQI {aqi}</span>
            <span className={styles.chipLabel}>{envData?.category || route?.aqiCategory || '—'}</span>
          </div>
        )}
        {safetyScore !== undefined && (
          <div className={styles.chip} style={{ borderColor: 'rgba(16,185,129,0.4)' }}>
            <Shield size={12} style={{ color: '#10b981' }} />
            <span style={{ color: '#10b981', fontWeight: 700 }}>{safetyScore}%</span>
            <span className={styles.chipLabel}>Safety</span>
          </div>
        )}
        {ecoScore !== undefined && (
          <div className={styles.chip} style={{ borderColor: 'rgba(6,182,212,0.4)' }}>
            <Cloud size={12} style={{ color: '#06b6d4' }} />
            <span style={{ color: '#06b6d4', fontWeight: 700 }}>{ecoScore}%</span>
            <span className={styles.chipLabel}>Eco</span>
          </div>
        )}
        {overallScore !== undefined && (
          <div
            className={styles.chip}
            style={{
              borderColor: overallScore >= 80 ? 'rgba(16,185,129,0.5)' : overallScore >= 60 ? 'rgba(245,158,11,0.5)' : 'rgba(239,68,68,0.5)',
              background: overallScore >= 80 ? 'rgba(16,185,129,0.1)' : overallScore >= 60 ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
            }}
          >
            <Zap size={12} style={{ color: overallScore >= 80 ? '#10b981' : overallScore >= 60 ? '#f59e0b' : '#ef4444' }} />
            <span style={{ color: overallScore >= 80 ? '#10b981' : overallScore >= 60 ? '#f59e0b' : '#ef4444', fontWeight: 700 }}>
              {overallScore}
            </span>
            <span className={styles.chipLabel}>Smart Score</span>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
