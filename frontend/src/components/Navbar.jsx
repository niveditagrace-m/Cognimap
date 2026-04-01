import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Moon, Sun, User, LogOut, Map, BarChart2, AlertTriangle, Trophy } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import useStore from '../store/useStore'
import styles from './Navbar.module.css'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, logout, darkMap, toggleDarkMap, activePanel, setActivePanel } = useStore()
  const [showMenu, setShowMenu] = useState(false)

  const handleLogout = () => {
    logout()
    toast.success('Signed out successfully')
    navigate('/')
  }

  const tabs = [
    { id: 'route', label: 'Navigate', icon: <Map size={15} /> },
    { id: 'reports', label: 'Reports', icon: <AlertTriangle size={15} /> },
    { id: 'profile', label: 'Profile', icon: <Trophy size={15} /> },
  ]

  return (
    <header className={styles.navbar}>
      {/* Brand */}
      <div className={styles.brand} onClick={() => navigate('/')}>
        <div className={styles.brandIcon}>
          <MapPin size={16} strokeWidth={2.5} style={{ color: '#3b82f6' }} />
        </div>
        <span className={styles.brandName}>Cognimap</span>
        <span className={styles.brandTag}>BETA</span>
      </div>

      {/* Tab Navigation */}
      <nav className={styles.tabs}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activePanel === tab.id ? styles.tabActive : ''}`}
            onClick={() => setActivePanel(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {activePanel === tab.id && (
              <motion.div className={styles.tabIndicator} layoutId="tab-indicator" />
            )}
          </button>
        ))}
      </nav>

      {/* Right controls */}
      <div className={styles.right}>
        <button
          className={`btn btn-ghost btn-sm ${styles.mapToggle}`}
          onClick={toggleDarkMap}
          title={darkMap ? 'Switch to light map' : 'Switch to dark map'}
        >
          {darkMap ? <Sun size={15} /> : <Moon size={15} />}
          <span className="hide-mobile">{darkMap ? 'Light' : 'Dark'}</span>
        </button>

        {user ? (
          <div className={styles.userMenu}>
            <button
              className={styles.userBtn}
              onClick={() => setShowMenu(s => !s)}
            >
              <div className={styles.avatar}>
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className={styles.userInfo}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.userPoints}>⚡ {user.points} pts</span>
              </div>
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  className={styles.dropdown}
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className={styles.dropdownHeader}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user.email}</span>
                  </div>
                  <div className={styles.dropdownStats}>
                    <div className={styles.dStat}>
                      <span style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>{user.points}</span>
                      <span>Points</span>
                    </div>
                    <div className={styles.dStat}>
                      <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>{user.reportsCount}</span>
                      <span>Reports</span>
                    </div>
                    <div className={styles.dStat}>
                      <span style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>{user.badges?.length || 0}</span>
                      <span>Badges</span>
                    </div>
                  </div>
                  <button className={styles.dropdownItem} onClick={() => { setShowMenu(false); setActivePanel('profile') }}>
                    <User size={14} /> My Profile
                  </button>
                  <button className={`${styles.dropdownItem} ${styles.dropdownDanger}`} onClick={handleLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth')}>
            <User size={14} /> Sign In
          </button>
        )}
      </div>
    </header>
  )
}
