import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { MapPin, Wind, Shield, Zap, ChevronRight, Globe, Activity, Star, ArrowRight, CheckCircle } from 'lucide-react'
import useStore from '../store/useStore'
import styles from './LandingPage.module.css'

const features = [
  { icon: <Shield size={22} />, title: 'Safety First',      desc: 'Routes scored by road quality, pothole data, and real-time community hazard reports.',  color: '#10b981', gradient: 'rgba(16,185,129,0.12)' },
  { icon: <Wind size={22} />,   title: 'Air Quality Aware', desc: 'Live AQI data integrated into every route score to protect your lungs on every trip.',  color: '#3b82f6', gradient: 'rgba(59,130,246,0.12)' },
  { icon: <Activity size={22} />, title: 'Smart Scoring',   desc: '5-factor algorithm weighing time, distance, pollution, road quality & weather risk.',   color: '#8b5cf6', gradient: 'rgba(139,92,246,0.12)' },
  { icon: <Globe size={22} />,  title: 'Community Reports', desc: 'Crowdsourced pothole & hazard reports from real drivers keeping everyone safer.',        color: '#f59e0b', gradient: 'rgba(245,158,11,0.12)' },
  { icon: <Zap size={22} />,    title: 'Real-time Updates', desc: 'Live WebSocket-powered alerts for dynamic road conditions as they happen.',              color: '#06b6d4', gradient: 'rgba(6,182,212,0.12)' },
  { icon: <Star size={22} />,   title: 'Gamification',      desc: 'Earn points and unlock achievement badges for contributing road condition reports.',     color: '#ef4444', gradient: 'rgba(239,68,68,0.12)' },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Enter Your Route',      desc: 'Type origin and destination — or use auto-complete for any city in India.',   icon: '📍', color: '#3b82f6' },
  { step: '02', title: 'AI Scores Each Route',  desc: 'Our algorithm fetches AQI, weather, road reports & calculates a Smart Score.', icon: '🧠', color: '#8b5cf6' },
  { step: '03', title: 'Pick the Best Route',   desc: 'Choose from fastest, safest, or eco-friendly — all colour-coded on the map.',  icon: '🗺️', color: '#10b981' },
  { step: '04', title: 'Report Road Issues',    desc: 'Spot a pothole? Tap to report. Earn points and help the whole community.',     icon: '🚨', color: '#f59e0b' },
]

const STATS = [
  { end: 5, suffix: '+',  label: 'Route Factors',   color: '#3b82f6' },
  { end: 100, suffix: '%', label: 'Real-time Data',  color: '#10b981' },
  { end: 3, suffix: 'x',  label: 'Smarter Choices', color: '#8b5cf6' },
  { end: 10, suffix: ' pts', label: 'Per Report',   color: '#f59e0b' },
]

function CountUp({ end, suffix }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = end / 40
    const timer = setInterval(() => {
      start += step
      if (start >= end) { setCount(end); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 30)
    return () => clearInterval(timer)
  }, [inView, end])
  return <span ref={ref}>{count}{suffix}</span>
}

export default function LandingPage() {
  const navigate = useNavigate()
  const { token } = useStore()

  return (
    <div className={styles.page}>
      {/* Ambient background */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.orb3} />
      <div className={styles.gridOverlay} />

      {/* Navbar */}
      <nav className={styles.nav}>
        <div className={styles.navBrand}>
          <div className={styles.navLogoIcon}>
            <MapPin size={16} strokeWidth={2.5} style={{ color: '#3b82f6' }} />
          </div>
          <span className={styles.navLogo}>Cognimap</span>
          <span className={styles.navBeta}>BETA</span>
        </div>
        <div className={styles.navLinks}>
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          {token ? (
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/map')}>
              Open Map <ArrowRight size={13} />
            </button>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth')}>Sign In</button>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth?mode=register')}>Get Started</button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <motion.div
          className={styles.heroContent}
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className={styles.heroBadge}>
            <span className="glow-dot" style={{ background: '#10b981' }} />
            Intelligent Navigation Platform · India
          </div>

          <h1 className={styles.heroTitle}>
            Navigate Smarter,<br />
            <span className={styles.heroGradient}>Not Just Faster</span>
          </h1>

          <p className={styles.heroDesc}>
            Cognimap enhances Google Maps with real-time air quality, road safety scores,
            and weather intelligence — recommending routes that protect your <strong>health</strong>,
            not just your schedule.
          </p>

          <div className={styles.heroCtas}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/map')}>
              <MapPin size={18} /> Explore the Map
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/auth?mode=register')}>
              Create Account <ChevronRight size={16} />
            </button>
          </div>

          <div className={styles.heroChecks}>
            {['No account required to start', 'Works in Demo mode instantly', 'Free & open-source'].map(t => (
              <span key={t} className={styles.heroCheck}>
                <CheckCircle size={13} style={{ color: '#10b981' }} /> {t}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          className={styles.heroVisual}
          initial={{ opacity: 0, x: 50, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15 }}
        >
          <div className={styles.mockDashboard}>
            {/* Browser bar */}
            <div className={styles.mockHeader}>
              <div className={styles.mockDot} style={{ background: '#ef4444' }} />
              <div className={styles.mockDot} style={{ background: '#f59e0b' }} />
              <div className={styles.mockDot} style={{ background: '#10b981' }} />
              <span className={styles.mockUrl}>cognimap.app/map</span>
            </div>

            {/* Map preview */}
            <div className={styles.mockMap}>
              <div className={styles.mockGrid} />
              {/* Road */}
              <div className={styles.mockRoadH} />
              <div className={styles.mockRoadV} />
              {/* Routes */}
              <svg className={styles.mockRoutesSvg} viewBox="0 0 280 160" fill="none">
                <path d="M30 130 Q80 80 140 90 Q200 100 250 30" stroke="#10b981" strokeWidth="3" strokeDasharray="6 4" opacity="0.9"/>
                <path d="M30 130 Q90 100 150 95 Q210 90 250 30" stroke="#3b82f6" strokeWidth="2" opacity="0.4"/>
                <path d="M30 130 Q70 110 130 100 Q190 85 250 30" stroke="#f59e0b" strokeWidth="2" opacity="0.35"/>
                {/* Origin */}
                <circle cx="30" cy="130" r="7" fill="#ef4444" />
                <text x="30" y="134" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">A</text>
                {/* Dest */}
                <circle cx="250" cy="30" r="7" fill="#10b981" />
                <text x="250" y="34" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">B</text>
                {/* hazard */}
                <circle cx="160" cy="92" r="6" fill="#f59e0b" opacity="0.85"/>
                <text x="160" y="96" textAnchor="middle" fontSize="8">⚠</text>
              </svg>
              {/* Route labels */}
              <div className={styles.mockRouteLegend}>
                <div><span style={{ background: '#10b981' }} />Safest ⭐</div>
                <div style={{ opacity: 0.5 }}><span style={{ background: '#3b82f6' }} />Fastest</div>
                <div style={{ opacity: 0.5 }}><span style={{ background: '#f59e0b' }} />Eco</div>
              </div>
            </div>

            {/* Metrics row */}
            <div className={styles.mockMetrics}>
              {[
                { label: 'Smart Score', value: '88', color: '#3b82f6', sub: 'Optimal' },
                { label: 'Safety',      value: '91%', color: '#10b981', sub: 'Excellent' },
                { label: 'AQI',         value: '74', color: '#f59e0b', sub: 'Moderate' },
                { label: 'Weather',     value: 'Low', color: '#06b6d4', sub: 'Risk' },
              ].map(m => (
                <div key={m.label} className={styles.mockMetric}>
                  <span style={{ color: m.color, fontWeight: 700, fontSize: 17 }}>{m.value}</span>
                  <span style={{ color: '#64748b', fontSize: 9, fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating badge */}
          <motion.div
            className={styles.floatingBadge}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span style={{ color: '#10b981', fontWeight: 700 }}>+10 pts</span>
            <span style={{ fontSize: 10, color: '#94a3b8' }}>Report submitted!</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats band */}
      <section className={styles.statsBand}>
        {STATS.map((s, i) => (
          <motion.div key={s.label} className={styles.statItem}
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
          >
            <span className={styles.statValue} style={{ color: s.color }}>
              <CountUp end={s.end} suffix={s.suffix} />
            </span>
            <span className={styles.statLabel}>{s.label}</span>
          </motion.div>
        ))}
      </section>

      {/* Features grid */}
      <section id="features" className={styles.features}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionPill}>✨ Features</div>
          <h2>Why Cognimap?</h2>
          <p>Every route decision powered by real intelligence</p>
        </div>
        <div className={styles.featureGrid}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className={`${styles.featureCard}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <div className={styles.featureIcon} style={{ background: f.gradient, border: `1px solid ${f.color}30` }}>
                <span style={{ color: f.color }}>{f.icon}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className={styles.featureAccent} style={{ background: f.color }} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className={styles.howSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionPill}>🧭 Process</div>
          <h2>How It Works</h2>
          <p>From start to finish in 4 smart steps</p>
        </div>
        <div className={styles.howGrid}>
          {HOW_IT_WORKS.map((step, i) => (
            <motion.div
              key={step.step}
              className={styles.howCard}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className={styles.howStep} style={{ color: step.color, borderColor: `${step.color}30`, background: `${step.color}10` }}>
                {step.step}
              </div>
              <div className={styles.howIcon}>{step.icon}</div>
              <h3 className={styles.howTitle}>{step.title}</h3>
              <p className={styles.howDesc}>{step.desc}</p>
              {i < HOW_IT_WORKS.length - 1 && <div className={styles.howConnector} />}
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="about" className={styles.cta}>
        <motion.div
          className={styles.ctaCard}
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className={styles.ctaOrb} />
          <div className={styles.ctaContent}>
            <div className={styles.sectionPill} style={{ alignSelf: 'center' }}>🚀 Get Started</div>
            <h2>Ready to navigate smarter?</h2>
            <p>Join the community that chooses safety, health and environment over raw speed.</p>
            <div className={styles.ctaBtns}>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/map')}>
                <MapPin size={18} /> Launch Cognimap Free
              </button>
              <button className="btn btn-ghost btn-lg" onClick={() => navigate('/auth?mode=register')}>
                Create Account <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <MapPin size={14} style={{ color: '#3b82f6' }} />
          <span>Cognimap</span>
        </div>
        <span className={styles.footerText}>© 2025 — Built for safer, healthier commutes 🌿</span>
        <div className={styles.footerLinks}>
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          <a onClick={() => navigate('/map')}>Open App</a>
        </div>
      </footer>
    </div>
  )
}
