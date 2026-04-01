import { useState, useEffect, useRef, useCallback } from 'react'
import { LoadScript, GoogleMap, DirectionsRenderer, Marker, InfoWindow } from '@react-google-maps/api'
import { toast } from 'react-hot-toast'
import { io } from 'socket.io-client'
import useStore from '../store/useStore'
import api from '../lib/api'
import { DARK_MAP_STYLE, LIGHT_MAP_STYLE, SEVERITY_COLORS, ROUTE_COLORS, REPORT_ICONS } from '../lib/constants'
import Navbar from '../components/Navbar'
import RoutePanel from '../components/RoutePanel'
import ReportModal from '../components/ReportModal'
import EnvironmentBanner from '../components/EnvironmentBanner'
import MapOverlay from '../components/MapOverlay'
import styles from './MapPage.module.css'

const LIBRARIES = ['places']
const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 }
const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''

export default function MapPage() {
  const {
    darkMap, reports, setReports, addReport,
    setShowReportModal, showReportModal, reportLocation, setReportLocation,
    setEnvData, activePanel,
  } = useStore()

  const [map, setMap] = useState(null)
  const [directionsResult, setDirectionsResult] = useState(null)  // raw Google result
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0)
  const [selectedMarker, setSelectedMarker] = useState(null)
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER)
  const socketRef = useRef(null)

  // Socket.io live updates
  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
    socketRef.current = io(socketUrl, { transports: ['websocket', 'polling'] })
    socketRef.current.on('report-update', ({ action, report }) => {
      if (action === 'new') {
        addReport(report)
        toast('🚨 New road report nearby!', { icon: '⚠️' })
      }
    })
    return () => socketRef.current?.disconnect()
  }, [])

  // Load reports
  useEffect(() => {
    api.get('/reports').then(r => setReports(r.data.reports || [])).catch(() => {})
  }, [])

  // Fetch environment data when map is idle
  const onMapIdle = useCallback(() => {
    if (!map) return
    const c = map.getCenter()
    if (!c) return
    const lat = c.lat(), lng = c.lng()
    setMapCenter({ lat, lng })
    api.get(`/environment/aqi?lat=${lat}&lng=${lng}`).then(r => setEnvData(r.data)).catch(() => {})
  }, [map])

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat()
    const lng = e.latLng.lng()
    setReportLocation({ lat, lng })
    setShowReportModal(true)
  }, [])

  const handleMapLoad = useCallback((mapInstance) => setMap(mapInstance), [])

  const routeCount = directionsResult?.routes?.length || 0

  return (
    <div className={styles.page}>
      <Navbar />
      <EnvironmentBanner />

      <div className={styles.layout}>
        {/* Left Panel */}
        <aside className={styles.sidebar}>
          <RoutePanel
            map={map}
            onDirections={(result) => {
              setDirectionsResult(result)
              setSelectedRouteIndex(0)
            }}
            selectedRouteIndex={selectedRouteIndex}
            setSelectedRouteIndex={setSelectedRouteIndex}
          />
        </aside>

        {/* Map */}
        <main className={styles.mapArea}>
          {!GOOGLE_MAPS_KEY || GOOGLE_MAPS_KEY === 'YOUR_GOOGLE_MAPS_API_KEY' ? (
            <DemoMap
              reports={reports}
              selectedMarker={selectedMarker}
              setSelectedMarker={setSelectedMarker}
              onAddReport={(loc) => { setReportLocation(loc); setShowReportModal(true) }}
              selectedRouteIndex={selectedRouteIndex}
            />
          ) : (
            <LoadScript googleMapsApiKey={GOOGLE_MAPS_KEY} libraries={LIBRARIES}>
              <GoogleMap
                mapContainerClassName={styles.googleMap}
                center={mapCenter}
                zoom={12}
                options={{
                  styles: darkMap ? DARK_MAP_STYLE : LIGHT_MAP_STYLE,
                  disableDefaultUI: false,
                  zoomControl: true,
                  mapTypeControl: false,
                  streetViewControl: false,
                  fullscreenControl: false,
                  clickableIcons: false,
                }}
                onLoad={handleMapLoad}
                onIdle={onMapIdle}
                onClick={handleMapClick}
              >
                {/* Render ALL routes simultaneously — selected is bold, others are ghosted */}
                {directionsResult && Array.from({ length: routeCount }).map((_, idx) => (
                  <DirectionsRenderer
                    key={idx}
                    directions={directionsResult}
                    routeIndex={idx}
                    options={{
                      polylineOptions: {
                        strokeColor: ROUTE_COLORS[idx] || '#3b82f6',
                        strokeWeight: selectedRouteIndex === idx ? 6 : 3,
                        strokeOpacity: selectedRouteIndex === idx ? 0.95 : 0.32,
                        zIndex: selectedRouteIndex === idx ? 10 : idx + 1,
                      },
                      suppressMarkers: idx !== selectedRouteIndex,
                      markerOptions: {
                        zIndex: 20,
                      },
                    }}
                  />
                ))}

                {/* Report markers */}
                {reports.map((r) => (
                  <Marker
                    key={r._id}
                    position={{ lat: r.location.lat, lng: r.location.lng }}
                    onClick={() => setSelectedMarker(r)}
                    icon={{
                      url: `data:image/svg+xml;utf8,${encodeURIComponent(
                        `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
                          <circle cx="16" cy="16" r="14" fill="${SEVERITY_COLORS[r.severity] || '#f59e0b'}" fill-opacity="0.9" stroke="white" stroke-width="2"/>
                          <text x="16" y="21" text-anchor="middle" font-size="14">
                            ${r.type === 'pothole' ? '🕳' : r.type === 'flooding' ? '🌊' : r.type === 'construction' ? '🚧' : r.type === 'accident' ? '🚗' : '⚠'}
                          </text>
                        </svg>`
                      )}`,
                      scaledSize: { width: 32, height: 32 },
                    }}
                  />
                ))}

                {/* Info window for selected marker */}
                {selectedMarker && (
                  <InfoWindow
                    position={{ lat: selectedMarker.location.lat, lng: selectedMarker.location.lng }}
                    onCloseClick={() => setSelectedMarker(null)}
                  >
                    <div style={{ background: '#111c33', color: '#f0f6ff', padding: 12, borderRadius: 8, minWidth: 180 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>
                        {REPORT_ICONS[selectedMarker.type]} {selectedMarker.type.replace('_', ' ').toUpperCase()}
                      </div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
                        Severity: <span style={{ color: SEVERITY_COLORS[selectedMarker.severity] }}>{selectedMarker.severity}</span>
                      </div>
                      {selectedMarker.description && (
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>{selectedMarker.description}</div>
                      )}
                      <div style={{ fontSize: 11, color: '#4a5568', marginTop: 6 }}>
                        By {selectedMarker.reporterName} · {new Date(selectedMarker.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>
          )}

          {/* Floating stats overlay */}
          <MapOverlay />

          {/* Click-to-report hint */}
          <div className={styles.mapHint}>
            <span>🖱️ Click anywhere on the map to report a road issue</span>
          </div>
        </main>
      </div>

      {showReportModal && <ReportModal />}
    </div>
  )
}

/* ---------------------------------------------------------------
   Enhanced demo map (canvas-based) shown when no Google API key
   --------------------------------------------------------------- */
function DemoMap({ reports, selectedMarker, setSelectedMarker, onAddReport, selectedRouteIndex }) {
  const canvasRef = useRef(null)

  const ROUTE_PATHS = [
    { color: '#3b82f6', path: (W, H) => [{ x: W * 0.15, y: H * 0.82 }, { x: W * 0.35, y: H * 0.55 }, { x: W * 0.65, y: H * 0.6 }, { x: W * 0.85, y: H * 0.18 }] },
    { color: '#10b981', path: (W, H) => [{ x: W * 0.15, y: H * 0.82 }, { x: W * 0.25, y: H * 0.35 }, { x: W * 0.6, y: H * 0.42 }, { x: W * 0.85, y: H * 0.18 }] },
    { color: '#f59e0b', path: (W, H) => [{ x: W * 0.15, y: H * 0.82 }, { x: W * 0.45, y: H * 0.75 }, { x: W * 0.72, y: H * 0.5 }, { x: W * 0.85, y: H * 0.18 }] },
  ]

  const ROUTE_LABELS = ['Fastest', 'Safest', 'Eco']

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width = canvas.offsetWidth
    const H = canvas.height = canvas.offsetHeight

    // Dark background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#060b18')
    bg.addColorStop(1, '#0a1020')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    // Grid lines (street grid)
    ctx.strokeStyle = '#121e38'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
    for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

    // Main roads
    ctx.strokeStyle = '#1a2f58'; ctx.lineWidth = 10
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke()
    ctx.strokeStyle = '#152342'; ctx.lineWidth = 6
    ctx.beginPath(); ctx.moveTo(0, H * 0.3); ctx.lineTo(W, H * 0.3); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W * 0.3, 0); ctx.lineTo(W * 0.3, H); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W * 0.7, 0); ctx.lineTo(W * 0.7, H); ctx.stroke()

    // Draw all routes (ghosted, then selected on top)
    ROUTE_PATHS.forEach((route, idx) => {
      const pts = route.path(W, H)
      const isSelected = idx === selectedRouteIndex
      ctx.strokeStyle = route.color
      ctx.lineWidth = isSelected ? 5 : 2.5
      ctx.globalAlpha = isSelected ? 0.95 : 0.25
      ctx.setLineDash(isSelected ? [] : [10, 6])
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length - 1; i++) {
        const cx = (pts[i].x + pts[i + 1].x) / 2
        const cy = (pts[i].y + pts[i + 1].y) / 2
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, cx, cy)
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1

      // Route label (midpoint)
      if (!isSelected) {
        const mid = pts[Math.floor(pts.length / 2)]
        ctx.fillStyle = route.color
        ctx.globalAlpha = 0.5
        ctx.font = '10px Inter, sans-serif'
        ctx.fillText(ROUTE_LABELS[idx], mid.x + 6, mid.y - 4)
        ctx.globalAlpha = 1
      }
    })

    // Selected route label
    const selRoute = ROUTE_PATHS[selectedRouteIndex]
    const selPts = selRoute.path(W, H)
    const midPt = selPts[1]
    ctx.fillStyle = selRoute.color
    ctx.font = 'bold 12px Inter, sans-serif'
    ctx.fillText(`● ${ROUTE_LABELS[selectedRouteIndex]}`, midPt.x + 8, midPt.y - 8)

    // Origin pin
    ctx.fillStyle = '#ef4444'
    ctx.beginPath(); ctx.arc(W * 0.15, H * 0.82, 10, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Inter'; ctx.fillText('A', W * 0.15 - 4, H * 0.82 + 4)

    // Dest pin  
    ctx.fillStyle = '#10b981'
    ctx.beginPath(); ctx.arc(W * 0.85, H * 0.18, 10, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.fillText('B', W * 0.85 - 4, H * 0.18 + 4)

    // Report markers
    reports.slice(0, 10).forEach((r, i) => {
      const x = W * (0.22 + (i * 0.083) % 0.6)
      const y = H * (0.28 + (i * 0.11) % 0.52)
      const color = SEVERITY_COLORS[r.severity] || '#f59e0b'
      ctx.fillStyle = color
      ctx.globalAlpha = 0.9
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.stroke()
      ctx.globalAlpha = 1
    })
  }, [reports, selectedRouteIndex])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', cursor: 'crosshair', display: 'block' }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const lat = 20.5937 + ((e.clientY - rect.top) / rect.height - 0.5) * -0.5
          const lng = 78.9629 + ((e.clientX - rect.left) / rect.width - 0.5) * 0.5
          onAddReport({ lat, lng })
        }}
      />

      {/* Demo map info badge */}
      <div style={{
        position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(8,13,26,0.9)', border: '1px solid rgba(59,130,246,0.3)',
        borderRadius: 10, padding: '8px 16px', textAlign: 'center', pointerEvents: 'none',
        backdropFilter: 'blur(12px)',
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#f0f6ff' }}>🗺️ Demo Map Mode — </span>
        <span style={{ fontSize: 11, color: '#94a3b8' }}>Add your <code style={{ color: '#3b82f6' }}>Google Maps API key</code> for live maps</span>
      </div>

      {/* Route color legend */}
      <div style={{
        position: 'absolute', bottom: 56, right: 16,
        background: 'rgba(8,13,26,0.88)', border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 10, padding: '10px 14px', pointerEvents: 'none',
        backdropFilter: 'blur(12px)',
      }}>
        {[['#3b82f6', 'Fastest'], ['#10b981', 'Safest ⭐'], ['#f59e0b', 'Eco-Friendly']].map(([color, label], i) => (
          <div key={label} style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: i < 2 ? 6 : 0,
            opacity: i === selectedRouteIndex ? 1 : 0.45,
            fontWeight: i === selectedRouteIndex ? 700 : 400,
          }}>
            <span style={{ display: 'inline-block', width: 28, height: 3, background: color, borderRadius: 2 }} />
            <span style={{ fontSize: 11, color: i === selectedRouteIndex ? color : '#94a3b8' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
