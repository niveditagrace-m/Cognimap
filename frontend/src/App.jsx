import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useStore from './store/useStore'
import api from './lib/api'
import MapPage from './pages/MapPage'
import AuthPage from './pages/AuthPage'
import LandingPage from './pages/LandingPage'

function App() {
  const { token, setUser, logout } = useStore()

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.user))
        .catch(() => logout())
    }
  }, [token])

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={token ? <Navigate to="/map" replace /> : <AuthPage />} />
      <Route path="/map" element={<MapPage />} />
    </Routes>
  )
}

export default App
