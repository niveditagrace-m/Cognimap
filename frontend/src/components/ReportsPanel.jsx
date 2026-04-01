import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ThumbsUp, Trash2, Plus, RefreshCw } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../lib/api'
import useStore from '../store/useStore'
import { SEVERITY_COLORS, REPORT_ICONS } from '../lib/constants'
import styles from './ReportsPanel.module.css'

const TYPE_LABELS = {
  pothole: 'Pothole',
  damaged_road: 'Damaged Road',
  flooding: 'Flooding',
  construction: 'Construction',
  accident: 'Accident',
  debris: 'Debris',
}

export default function ReportsPanel() {
  const { reports, setReports, setShowReportModal, setReportLocation, user } = useStore()
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  const load = async () => {
    setLoading(true)
    try {
      const r = await api.get('/reports')
      setReports(r.data.reports || [])
    } catch { toast.error('Failed to load reports') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const upvote = async (id) => {
    try {
      await api.post(`/reports/${id}/upvote`)
      setReports(reports.map(r => r._id === id ? { ...r, upvotes: (r.upvotes || 0) + 1 } : r))
      toast.success('+1 upvote')
    } catch { toast.error('Failed') }
  }

  const filtered = filter === 'all' ? reports : reports.filter(r => r.severity === filter)

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <h2 className={styles.title}>
            <AlertTriangle size={16} style={{ color: '#f59e0b' }} />
            Road Reports
          </h2>
          <div className={styles.headerActions}>
            <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
              <RefreshCw size={13} className={loading ? styles.spin : ''} />
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { setReportLocation(null); setShowReportModal(true) }}
            >
              <Plus size={13} /> Report
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className={styles.filters}>
          {['all', 'critical', 'high', 'medium', 'low'].map(f => (
            <button
              key={f}
              className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
              onClick={() => setFilter(f)}
              style={filter === f && f !== 'all' ? { color: SEVERITY_COLORS[f], borderColor: `${SEVERITY_COLORS[f]}40` } : {}}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              <span className={styles.filterCount}>
                {f === 'all' ? reports.length : reports.filter(r => r.severity === f).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.list}>
        {loading && (
          <div className={styles.loadingState}>
            <span className="spinner" />
            <span>Loading reports…</span>
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className={styles.emptyState}>
            <span style={{ fontSize: 40 }}>🛣️</span>
            <p>No reports yet. Be the first to report a road issue!</p>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { setReportLocation(null); setShowReportModal(true) }}
            >
              <Plus size={13} /> Add Report
            </button>
          </div>
        )}

        {filtered.map((report, i) => (
          <motion.div
            key={report._id}
            className={styles.reportCard}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className={styles.cardLeft}>
              <div
                className={styles.typeIcon}
                style={{ background: `${SEVERITY_COLORS[report.severity]}15`, border: `1px solid ${SEVERITY_COLORS[report.severity]}30` }}
              >
                {REPORT_ICONS[report.type] || '⚠️'}
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardTitle}>{TYPE_LABELS[report.type] || report.type}</div>
                {report.location?.address && (
                  <div className={styles.cardAddress}>📍 {report.location.address}</div>
                )}
                {!report.location?.address && (
                  <div className={styles.cardAddress}>
                    📍 {report.location.lat.toFixed(4)}, {report.location.lng.toFixed(4)}
                  </div>
                )}
                {report.description && (
                  <div className={styles.cardDesc}>{report.description}</div>
                )}
                <div className={styles.cardMeta}>
                  <span
                    className="badge"
                    style={{ background: `${SEVERITY_COLORS[report.severity]}15`, color: SEVERITY_COLORS[report.severity], border: `1px solid ${SEVERITY_COLORS[report.severity]}30`, fontSize: 10 }}
                  >
                    {report.severity}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    by {report.reporterName}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.cardActions}>
              <button
                className={styles.upvoteBtn}
                onClick={() => upvote(report._id)}
                title="Upvote this report"
              >
                <ThumbsUp size={12} />
                <span>{report.upvotes || 0}</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
