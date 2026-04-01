import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Navigation, Search, Loader, ChevronDown, ChevronUp, Clock, Ruler,
  Shield, Leaf, Zap, Star, ArrowRight, BarChart2, X,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../lib/api'
import useStore from '../store/useStore'
import { ROUTE_COLORS, AQI_COLOR } from '../lib/constants'
import ReportsPanel from './ReportsPanel'
import ProfilePanel from './ProfilePanel'
import styles from './RoutePanel.module.css'

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

const DEMO_ROUTES = [
  {
    index: 0, summary: 'Via NH-48', duration: { text: '28 min', value: 1680 }, distance: { text: '18.2 km', value: 18200 },
    overallScore: 79, safetyScore: 83, ecoScore: 76, aqi: 92, aqiCategory: 'Moderate', weatherRisk: 0.15, roadScore: 0.18, recommended: false,
    factors: { time: 0.2, distance: 0.4, pollution: 0.46, road: 0.18, weather: 0.15 },
  },
  {
    index: 1, summary: 'Via Outer Ring Rd', duration: { text: '34 min', value: 2040 }, distance: { text: '16.8 km', value: 16800 },
    overallScore: 88, safetyScore: 91, ecoScore: 82, aqi: 74, aqiCategory: 'Moderate', weatherRisk: 0.12, roadScore: 0.08, recommended: true,
    factors: { time: 0.6, distance: 0.2, pollution: 0.37, road: 0.08, weather: 0.12 },
  },
  {
    index: 2, summary: 'Via City Centre', duration: { text: '42 min', value: 2520 }, distance: { text: '15.1 km', value: 15100 },
    overallScore: 72, safetyScore: 74, ecoScore: 85, aqi: 61, aqiCategory: 'Good', weatherRisk: 0.12, roadScore: 0.35, recommended: false,
    factors: { time: 0.9, distance: 0.0, pollution: 0.30, road: 0.35, weather: 0.12 },
  },
]

export default function RoutePanel({ map, onDirections, selectedRouteIndex, setSelectedRouteIndex }) {
  const { activePanel, smartRoutes, setSmartRoutes, isLoadingRoutes, setIsLoadingRoutes, setSelectedRoute } = useStore()
  const [origin, setOrigin] = useState('')
  const [dest, setDest] = useState('')
  const [expandedRoute, setExpandedRoute] = useState(0)
  const [showCompare, setShowCompare] = useState(false)

  const originRef = useRef(null)
  const destRef = useRef(null)
  const originAutoRef = useRef(null)
  const destAutoRef = useRef(null)

  // keep store in sync
  useEffect(() => {
    setSelectedRoute(selectedRouteIndex)
  }, [selectedRouteIndex])

  // Attach Google Places autocomplete — poll until Maps JS is fully loaded
  useEffect(() => {
    if (!GOOGLE_KEY || GOOGLE_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') return
    const interval = setInterval(() => {
      if (typeof window.google === 'undefined' || !window.google.maps?.places) return
      clearInterval(interval)
      if (originRef.current && !originAutoRef.current) {
        originAutoRef.current = new window.google.maps.places.Autocomplete(originRef.current)
        originAutoRef.current.addListener('place_changed', () => setOrigin(originRef.current.value))
      }
      if (destRef.current && !destAutoRef.current) {
        destAutoRef.current = new window.google.maps.places.Autocomplete(destRef.current)
        destAutoRef.current.addListener('place_changed', () => setDest(destRef.current.value))
      }
    }, 300)
    return () => clearInterval(interval)
  }, [activePanel])

  const getRoutes = useCallback(async (e) => {
    e?.preventDefault()
    if (!origin.trim() || !dest.trim()) {
      toast.error('Enter both origin and destination')
      return
    }

    setIsLoadingRoutes(true)
    setSmartRoutes([])
    setShowCompare(false)

    try {
      if (!GOOGLE_KEY || GOOGLE_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
        // No API key — use demo data
        await new Promise(r => setTimeout(r, 1400))
        setSmartRoutes(DEMO_ROUTES)
        setSelectedRouteIndex(0)
        toast.success('Smart routes computed! (Demo mode)', { icon: '🗺️' })
        return
      }

      // Wait for Google Maps JS to be ready (may still be loading)
      if (!window.google?.maps?.DirectionsService) {
        toast.error('Google Maps is still loading — please wait a moment and try again.')
        return
      }

      const directionsService = new window.google.maps.DirectionsService()
      const result = await directionsService.route({
        origin,
        destination: dest,
        travelMode: 'DRIVING',
        provideRouteAlternatives: true,
      })

      onDirections(result)

      const routes = result.routes.map((r, i) => ({
        index: i,
        summary: r.summary,
        duration: r.legs[0].duration,
        distance: r.legs[0].distance,
      }))

      const originLat = result.routes[0].legs[0].start_location.lat()
      const originLng = result.routes[0].legs[0].start_location.lng()
      const destLat = result.routes[0].legs[0].end_location.lat()
      const destLng = result.routes[0].legs[0].end_location.lng()

      const res = await api.post('/routes/smart', { routes, originLat, originLng, destLat, destLng })
      setSmartRoutes(res.data.routes)
      setSelectedRouteIndex(0)
      toast.success('Smart routes computed!', { icon: '🧭' })
    } catch (err) {
      console.error(err)
      toast.error('Could not get live routes. Check your API key is valid.')
      setSmartRoutes(DEMO_ROUTES)
    } finally {
      setIsLoadingRoutes(false)
    }
  }, [origin, dest])

  if (activePanel === 'reports') return <ReportsPanel />
  if (activePanel === 'profile') return <ProfilePanel />

  const recommendedRoute = smartRoutes.find(r => r.recommended)
  const fastestRoute = smartRoutes.reduce((a, b) => (a.duration?.value || 0) < (b.duration?.value || 0) ? a : b, smartRoutes[0] || {})

  return (
    <div className={styles.panel}>
      {/* Search Form */}
      <div className={styles.searchSection}>
        <h2 className={styles.panelTitle}>
          <Navigation size={17} style={{ color: 'var(--accent-blue)' }} />
          Smart Navigation
        </h2>

        <form onSubmit={getRoutes} className={styles.form}>
          <div className={styles.field}>
            <div className={styles.dot} style={{ background: '#ef4444' }} />
            <input
              ref={originRef}
              className="input"
              placeholder="From: Origin"
              value={origin}
              onChange={e => setOrigin(e.target.value)}
            />
          </div>
          <div className={styles.routeLine} />
          <div className={styles.field}>
            <div className={styles.dot} style={{ background: '#10b981' }} />
            <input
              ref={destRef}
              className="input"
              placeholder="To: Destination"
              value={dest}
              onChange={e => setDest(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 4 }}
            disabled={isLoadingRoutes}
          >
            {isLoadingRoutes
              ? <><span className="spinner" /> Analyzing routes…</>
              : <><Zap size={15} /> Get Smart Routes</>}
          </button>
        </form>


      </div>

      {/* Route List */}
      <AnimatePresence>
        {smartRoutes.length > 0 && (
          <motion.div
            className={styles.routes}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className={styles.routesHeader}>
              <span className={styles.routesTitle}>Route Options</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className={styles.routeCount}>{smartRoutes.length} routes</span>
                <button
                  className={`btn btn-ghost btn-sm ${styles.compareBtn}`}
                  onClick={() => setShowCompare(v => !v)}
                  title="Compare routes"
                >
                  <BarChart2 size={13} />
                  <span style={{ fontSize: 11 }}>Compare</span>
                </button>
              </div>
            </div>

            {/* Comparison table */}
            <AnimatePresence>
              {showCompare && smartRoutes.length > 1 && (
                <motion.div
                  className={styles.compareTable}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className={styles.compareHeader}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>Route Comparison</span>
                    <button className={styles.closeCompare} onClick={() => setShowCompare(false)}>
                      <X size={12} />
                    </button>
                  </div>
                  <div className={styles.compareGrid}>
                    {/* Header row */}
                    <div className={styles.compareLabel} />
                    {smartRoutes.map((r, i) => (
                      <div key={i} className={styles.compareCol}
                        style={{ color: ROUTE_COLORS[i], fontWeight: 700, fontSize: 11 }}
                        onClick={() => { setSelectedRouteIndex(i); setExpandedRoute(i) }}
                      >
                        <div style={{
                          width: 10, height: 10, borderRadius: '50%',
                          background: ROUTE_COLORS[i], display: 'inline-block', marginRight: 4
                        }} />
                        R{i + 1}
                        {r.recommended && <span style={{ color: '#10b981', fontSize: 9, marginLeft: 2 }}>★</span>}
                      </div>
                    ))}
                    {/* Rows */}
                    {[
                      { label: '⏱ Time', key: r => r.duration?.text },
                      { label: '📏 Distance', key: r => r.distance?.text },
                      { label: '🎯 Score', key: r => r.overallScore, best: Math.max(...smartRoutes.map(r => r.overallScore)) },
                      { label: '🛡 Safety', key: r => `${r.safetyScore}%`, bestVal: r => r.safetyScore, bestFn: Math.max },
                      { label: '🌬 AQI', key: r => r.aqi, best: Math.min(...smartRoutes.map(r => r.aqi)), low: true },
                    ].map(row => (
                      <div key={row.label} className={styles.compareRow}>
                        <div className={styles.compareLabel}>{row.label}</div>
                        {smartRoutes.map((r, i) => {
                          const val = row.key(r)
                          const numVal = typeof val === 'number' ? val : (row.bestVal ? row.bestVal(r) : null)
                          const isBest = row.best !== undefined && numVal !== null &&
                            (row.low ? numVal === row.best : numVal === row.best)
                          return (
                            <div key={i} className={styles.compareCell}
                              style={{ color: isBest ? (row.low ? '#10b981' : '#10b981') : 'var(--text-secondary)', fontWeight: isBest ? 700 : 400 }}
                            >
                              {val}
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {smartRoutes.map((route, i) => (
              <RouteCard
                key={route.index}
                route={route}
                selected={selectedRouteIndex === i}
                expanded={expandedRoute === i}
                onSelect={() => { setSelectedRouteIndex(i); setExpandedRoute(i) }}
                onToggleExpand={() => setExpandedRoute(v => v === i ? -1 : i)}
                color={ROUTE_COLORS[i]}
                delay={i * 0.08}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {smartRoutes.length === 0 && !isLoadingRoutes && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🧭</div>
          <p>Enter a route above to get your smart navigation score</p>
          <div className={styles.emptyHints}>
            {['⏱️ Travel time', '🌬️ Air quality', '🛣️ Road safety', '🌧️ Weather risk'].map(h => (
              <span key={h} className={styles.emptyHint}>{h}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RouteCard({ route, selected, expanded, onSelect, onToggleExpand, color, delay }) {
  const scoreColor = route.overallScore >= 80 ? '#10b981' : route.overallScore >= 60 ? '#f59e0b' : '#ef4444'

  return (
    <motion.div
      className={`${styles.routeCard} ${selected ? styles.routeCardSelected : ''}`}
      style={{ borderColor: selected ? color : undefined }}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      onClick={onSelect}
    >
      {/* Header */}
      <div className={styles.routeHeader}>
        <div className={styles.routeLeft}>
          <div className={styles.routeColorDot} style={{ background: color }} />
          <div>
            <div className={styles.routeName}>{route.summary}</div>
            <div className={styles.routeMeta}>
              <Clock size={11} /> {route.duration?.text}
              <Ruler size={11} style={{ marginLeft: 8 }} /> {route.distance?.text}
            </div>
          </div>
        </div>
        <div className={styles.routeRight}>
          {route.recommended && (
            <span className="badge badge-green" style={{ fontSize: 10 }}>
              <Star size={9} /> Best
            </span>
          )}
          <div className={styles.scoreCircle} style={{ color: scoreColor, borderColor: `${scoreColor}40` }}>
            {route.overallScore}
          </div>
          <button
            className={styles.expandBtn}
            onClick={e => { e.stopPropagation(); onToggleExpand() }}
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {/* Quick metrics */}
      <div className={styles.quickMetrics}>
        <MetricPill icon={<Shield size={11} />} label="Safety" value={`${route.safetyScore}%`} color="#10b981" />
        <MetricPill icon={<Leaf size={11} />} label="Eco" value={`${route.ecoScore}%`} color="#06b6d4" />
        <MetricPill icon={<span style={{ fontSize: 10 }}>AQI</span>} label="" value={route.aqi} color={AQI_COLOR(route.aqi)} />
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className={styles.expandedContent}
          >
            <div className={styles.divider} />
            <div className={styles.factorsTitle}>Score Breakdown</div>
            {[
              { label: 'Travel Time', value: route.factors?.time, icon: '⏱️', invert: true },
              { label: 'Distance', value: route.factors?.distance, icon: '📏', invert: true },
              { label: 'Air Pollution', value: route.factors?.pollution, icon: '🌬️', invert: true },
              { label: 'Road Quality', value: route.factors?.road, icon: '🛣️', invert: true },
              { label: 'Weather Risk', value: route.factors?.weather, icon: '🌧️', invert: true },
            ].map(f => (
              <FactorBar key={f.label} {...f} />
            ))}
            <div className={styles.aqiInfo}>
              <span className="badge" style={{ background: `${AQI_COLOR(route.aqi)}18`, color: AQI_COLOR(route.aqi), border: `1px solid ${AQI_COLOR(route.aqi)}40` }}>
                ● AQI {route.aqi} — {route.aqiCategory}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function MetricPill({ icon, label, value, color }) {
  return (
    <div className={styles.metricPill} style={{ borderColor: `${color}30` }}>
      <span style={{ color }}>{icon}</span>
      {label && <span className={styles.metricPillLabel}>{label}</span>}
      <span className={styles.metricPillValue} style={{ color }}>{value}</span>
    </div>
  )
}

function FactorBar({ label, value = 0, icon, invert }) {
  const displayVal = invert ? (1 - value) : value
  const percent = Math.round(displayVal * 100)
  const color = percent >= 70 ? '#10b981' : percent >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <div className={styles.factorBar}>
      <div className={styles.factorLabel}>
        <span>{icon} {label}</span>
        <span style={{ color }}>{percent}%</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${percent}%`, background: color }}
        />
      </div>
    </div>
  )
}
