import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Trophy, Star, Zap, MapPin, LogIn, Medal, Crown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import api from '../lib/api'
import useStore from '../store/useStore'
import styles from './ProfilePanel.module.css'

const BADGE_META = {
  'Road Watcher':   { icon: '👁️', color: '#3b82f6', desc: '5+ reports submitted' },
  'Eco Warrior':    { icon: '🌿', color: '#10b981', desc: 'Chose eco route 10 times' },
  'Safety First':   { icon: '🛡️', color: '#8b5cf6', desc: 'Always picks safest route' },
  'Community Hero': { icon: '🦸', color: '#f59e0b', desc: '25+ reports submitted' },
}

const PREFERENCE_OPTIONS = [
  { value: 'fastest',      label: 'Fastest',      icon: '⚡', desc: 'Minimize travel time',    color: '#3b82f6' },
  { value: 'safest',       label: 'Safest',        icon: '🛡️', desc: 'Prioritize road safety',  color: '#10b981' },
  { value: 'eco-friendly', label: 'Eco-Friendly',  icon: '🌿', desc: 'Minimize pollution',       color: '#06b6d4' },
]

const TABS = [
  { id: 'profile',     label: 'Profile',      icon: '👤' },
  { id: 'leaderboard', label: 'Leaderboard',  icon: '🏆' },
]

export default function ProfilePanel() {
  const navigate   = useNavigate()
  const { user, setUser, logout } = useStore()
  const [saving, setSaving]         = useState(false)
  const [tab, setTab]               = useState('profile')
  const [leaders, setLeaders]       = useState([])
  const [loadingLB, setLoadingLB]   = useState(false)

  useEffect(() => {
    if (tab === 'leaderboard') fetchLeaderboard()
  }, [tab])

  const fetchLeaderboard = async () => {
    setLoadingLB(true)
    try {
      const res = await api.get('/auth/leaderboard')
      setLeaders(res.data.leaderboard || [])
    } catch { toast.error('Could not load leaderboard') }
    finally { setLoadingLB(false) }
  }

  const updatePreference = async (pref) => {
    setSaving(true)
    try {
      const res = await api.patch('/auth/preferences', { preferredRoute: pref })
      setUser(res.data.user)
      toast.success('Preference updated!')
    } catch { toast.error('Failed to update preference') }
    finally { setSaving(false) }
  }

  /* ---- Guest state ---- */
  if (!user) {
    return (
      <div className={styles.panel}>
        <div className={styles.guestState}>
          <div className={styles.guestIcon}>
            <User size={32} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <h3>Join Cognimap</h3>
          <p>Sign in to track your contributions, earn badges, and save your navigation preferences.</p>
          <div className={styles.guestFeatures}>
            {[
              { icon: '⚡', label: 'Earn points for reports' },
              { icon: '🏆', label: 'Unlock achievement badges' },
              { icon: '🛡️', label: 'Save route preferences' },
              { icon: '📊', label: 'View your stats' },
            ].map(f => (
              <div key={f.label} className={styles.guestFeature}>
                <span>{f.icon}</span><span>{f.label}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => navigate('/auth')}>
            <LogIn size={15} /> Sign In / Register
          </button>
          <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={() => setTab('leaderboard')}>
            🏆 View Leaderboard
          </button>

          {/* Leaderboard even for guests */}
          {tab === 'leaderboard' && <LeaderboardSection leaders={leaders} loading={loadingLB} userId={null} />}
        </div>
      </div>
    )
  }

  const levelInfo = getLevel(user.points)

  return (
    <div className={styles.panel}>
      {/* Tab bar */}
      <div className={styles.tabBar}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`${styles.tabBtn} ${tab === t.id ? styles.tabBtnActive : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>

            {/* Profile header */}
            <div className={styles.profileHeader}>
              <div className={styles.avatarLarge}>{user.name?.[0]?.toUpperCase()}</div>
              <div className={styles.profileInfo}>
                <h3 className={styles.profileName}>{user.name}</h3>
                <p className={styles.profileEmail}>{user.email}</p>
                <div className={styles.levelBadge} style={{ background: `${levelInfo.color}15`, border: `1px solid ${levelInfo.color}30`, color: levelInfo.color }}>
                  {levelInfo.icon} {levelInfo.name}
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className={styles.statsGrid}>
              {[
                { label: 'Points',  value: user.points,             icon: <Zap size={14} />,    color: '#f59e0b' },
                { label: 'Reports', value: user.reportsCount,        icon: <MapPin size={14} />, color: '#ef4444' },
                { label: 'Badges',  value: user.badges?.length || 0, icon: <Trophy size={14} />, color: '#8b5cf6' },
                { label: 'Level',   value: levelInfo.level,          icon: <Star size={14} />,   color: '#06b6d4' },
              ].map(s => (
                <div key={s.label} className={styles.statCard}>
                  <span style={{ color: s.color }}>{s.icon}</span>
                  <span className={styles.statValue} style={{ color: s.color }}>{s.value}</span>
                  <span className={styles.statLabel}>{s.label}</span>
                </div>
              ))}
            </div>

            {/* XP Progress */}
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Progress to {levelInfo.nextName}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.points} / {levelInfo.nextThreshold} pts</span>
              </div>
              <div className="progress-bar" style={{ height: 8, borderRadius: 4 }}>
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.min(100, (user.points / levelInfo.nextThreshold) * 100)}%`,
                    background: `linear-gradient(90deg, ${levelInfo.color}, var(--accent-cyan))`,
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>

            {/* Badges */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Badges</div>
              {user.badges?.length > 0 ? (
                <div className={styles.badgeGrid}>
                  {user.badges.map(badge => {
                    const meta = BADGE_META[badge] || { icon: '🏅', color: '#f59e0b', desc: badge }
                    return (
                      <div key={badge} className={styles.badge} style={{ borderColor: `${meta.color}30`, background: `${meta.color}08` }}>
                        <span className={styles.badgeIcon}>{meta.icon}</span>
                        <span className={styles.badgeName} style={{ color: meta.color }}>{badge}</span>
                        <span className={styles.badgeDesc}>{meta.desc}</span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className={styles.noBadges}>🏅 Submit 5 road reports to earn your first badge!</div>
              )}
            </div>

            {/* Route Preference */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Route Preference</div>
              <div className={styles.prefGrid}>
                {PREFERENCE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`${styles.prefBtn} ${user.preferredRoute === opt.value ? styles.prefBtnActive : ''}`}
                    style={user.preferredRoute === opt.value ? { borderColor: opt.color, background: `${opt.color}10` } : {}}
                    onClick={() => updatePreference(opt.value)}
                    disabled={saving}
                  >
                    <span className={styles.prefIcon}>{opt.icon}</span>
                    <span className={styles.prefLabel} style={user.preferredRoute === opt.value ? { color: opt.color } : {}}>{opt.label}</span>
                    <span className={styles.prefDesc}>{opt.desc}</span>
                    {user.preferredRoute === opt.value && <span className={styles.prefCheck} style={{ color: opt.color }}>✓</span>}
                  </button>
                ))}
              </div>
            </div>

            {/* Sign out */}
            <div className={styles.section} style={{ paddingBottom: 20 }}>
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', color: 'var(--accent-red)' }}
                onClick={() => { logout(); toast.success('Signed out'); navigate('/') }}>
                Sign Out
              </button>
            </div>
          </motion.div>
        )}

        {tab === 'leaderboard' && (
          <motion.div key="lb" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
            <LeaderboardSection leaders={leaders} loading={loadingLB} userId={user?.id} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ----- Leaderboard section ----- */
function LeaderboardSection({ leaders, loading, userId }) {
  const rankIcon = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return `#${rank}`
  }

  return (
    <div className={styles.leaderboardSection}>
      <div className={styles.lbHeader}>
        <Crown size={16} style={{ color: '#f59e0b' }} />
        <span>Top Contributors</span>
      </div>
      {loading && (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
          <span className="spinner" style={{ display: 'inline-block' }} />
        </div>
      )}
      {!loading && leaders.map((entry, i) => (
        <motion.div
          key={i}
          className={`${styles.lbRow} ${entry.id === userId ? styles.lbRowSelf : ''}`}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <span className={styles.lbRank} style={{ color: i < 3 ? ['#f59e0b', '#94a3b8', '#cd7c3a'][i] : 'var(--text-muted)' }}>
            {rankIcon(entry.rank)}
          </span>
          <div className={styles.lbAvatar} style={{
            background: i < 3 ? ['rgba(245,158,11,0.15)', 'rgba(148,163,184,0.15)', 'rgba(205,124,58,0.15)'][i] : 'var(--bg-card)',
          }}>
            {entry.name[0].toUpperCase()}
          </div>
          <div className={styles.lbInfo}>
            <span className={styles.lbName}>{entry.name}</span>
            <span className={styles.lbMeta}>{entry.reportsCount} reports · {entry.badges?.length || 0} badges</span>
          </div>
          <div className={styles.lbPoints}>
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>{entry.points}</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>pts</span>
          </div>
        </motion.div>
      ))}
      {!loading && leaders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: 13 }}>
          No data yet — start submitting road reports! 🚀
        </div>
      )}
    </div>
  )
}

function getLevel(points) {
  const levels = [
    { level: 1, name: 'Explorer',      nextName: 'Navigator',     nextThreshold: 50,   icon: '🌱', color: '#10b981' },
    { level: 2, name: 'Navigator',     nextName: 'Road Scout',    nextThreshold: 150,  icon: '🧭', color: '#3b82f6' },
    { level: 3, name: 'Road Scout',    nextName: 'Safety Guard',  nextThreshold: 350,  icon: '🗺️', color: '#8b5cf6' },
    { level: 4, name: 'Safety Guard',  nextName: 'City Champion', nextThreshold: 700,  icon: '🛡️', color: '#f59e0b' },
    { level: 5, name: 'City Champion', nextName: 'Max Level',     nextThreshold: 1000, icon: '🏆', color: '#ef4444' },
  ]
  for (const l of levels) { if (points < l.nextThreshold) return l }
  return levels[levels.length - 1]
}
