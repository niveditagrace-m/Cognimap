import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MapPin, AlertTriangle, Send } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../lib/api'
import useStore from '../store/useStore'
import styles from './ReportModal.module.css'

const REPORT_TYPES = [
  { value: 'pothole', label: '🕳️ Pothole', desc: 'Hole or depression in road' },
  { value: 'damaged_road', label: '⚠️ Damaged Road', desc: 'Cracked or broken surface' },
  { value: 'flooding', label: '🌊 Flooding', desc: 'Water on road surface' },
  { value: 'construction', label: '🚧 Construction', desc: 'Active roadworks' },
  { value: 'accident', label: '🚗 Accident', desc: 'Vehicle accident or debris' },
  { value: 'debris', label: '🪨 Debris', desc: 'Objects blocking road' },
]

const SEVERITIES = [
  { value: 'low', label: 'Low', color: '#10b981', desc: 'Minor inconvenience' },
  { value: 'medium', label: 'Medium', color: '#f59e0b', desc: 'Slows traffic' },
  { value: 'high', label: 'High', color: '#ef4444', desc: 'Dangerous' },
  { value: 'critical', label: 'Critical', color: '#8b5cf6', desc: 'Road unusable' },
]

export default function ReportModal() {
  const { setShowReportModal, reportLocation, addReport, user } = useStore()
  const [type, setType] = useState('pothole')
  const [severity, setSeverity] = useState('medium')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  const close = () => setShowReportModal(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/reports', {
        type,
        severity,
        lat: reportLocation?.lat || 20.5937,
        lng: reportLocation?.lng || 78.9629,
        description,
      })
      addReport(res.data.report)
      toast.success(
        user
          ? `Report submitted! +10 points earned 🎯`
          : 'Report submitted! Sign in to earn points.',
        { icon: '✅' }
      )
      close()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className={styles.overlay} onClick={close}>
        <motion.div
          className={styles.modal}
          onClick={e => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', damping: 22, stiffness: 300 }}
        >
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerLeft}>
              <div className={styles.headerIcon}>
                <AlertTriangle size={16} style={{ color: '#f59e0b' }} />
              </div>
              <div>
                <h3 className={styles.title}>Report Road Issue</h3>
                <p className={styles.subtitle}>
                  {reportLocation
                    ? `📍 ${reportLocation.lat.toFixed(4)}, ${reportLocation.lng.toFixed(4)}`
                    : 'Help keep roads safe for everyone'}
                </p>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={close}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={submit} className={styles.form}>
            {/* Type */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>Issue Type</label>
              <div className={styles.typeGrid}>
                {REPORT_TYPES.map(t => (
                  <button
                    key={t.value}
                    type="button"
                    className={`${styles.typeBtn} ${type === t.value ? styles.typeBtnActive : ''}`}
                    onClick={() => setType(t.value)}
                  >
                    <span className={styles.typeEmoji}>{t.label.split(' ')[0]}</span>
                    <span className={styles.typeLabel}>{t.label.slice(2)}</span>
                    <span className={styles.typeDesc}>{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Severity */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>Severity</label>
              <div className={styles.severityRow}>
                {SEVERITIES.map(s => (
                  <button
                    key={s.value}
                    type="button"
                    className={`${styles.sevBtn} ${severity === s.value ? styles.sevBtnActive : ''}`}
                    style={severity === s.value ? { borderColor: s.color, background: `${s.color}12` } : {}}
                    onClick={() => setSeverity(s.value)}
                  >
                    <span style={{ color: s.color, fontWeight: 700, fontSize: 13 }}>{s.label}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{s.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                className={`input ${styles.textarea}`}
                placeholder="Add details to help other drivers…"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
              />
            </div>

            {/* Points hint */}
            {!user && (
              <div className={styles.pointsHint}>
                <span>🎯 Sign in to earn 10 points for each report!</span>
              </div>
            )}

            <div className={styles.footer}>
              <button type="button" className="btn btn-ghost" onClick={close}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner" /> : <Send size={14} />}
                Submit Report
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
