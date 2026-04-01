import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '../lib/api'
import useStore from '../store/useStore'
import styles from './AuthPage.module.css'

export default function AuthPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { setUser, setToken } = useStore()

  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }

      const res = await api.post(endpoint, payload)
      setToken(res.data.token)
      setUser(res.data.user)
      toast.success(mode === 'login' ? `Welcome back, ${res.data.user.name}!` : `Welcome to Cognimap, ${res.data.user.name}!`)
      navigate('/map')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.orb1} />
      <div className={styles.orb2} />

      <button className={`btn btn-ghost btn-sm ${styles.back}`} onClick={() => navigate('/')}>
        <ArrowLeft size={14} /> Back
      </button>

      <motion.div
        className={styles.card}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <MapPin size={22} strokeWidth={2.5} style={{ color: '#3b82f6' }} />
          </div>
          <span>Cognimap</span>
        </div>

        <h2 className={styles.title}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>
        <p className={styles.subtitle}>
          {mode === 'login'
            ? 'Sign in to access your smart navigation dashboard'
            : 'Join Cognimap and navigate with intelligence'}
        </p>

        <form onSubmit={submit} className={styles.form}>
          <AnimatePresence mode="wait">
            {mode === 'register' && (
              <motion.div
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={styles.fieldWrap}
              >
                <div className={styles.field}>
                  <label>Full Name</label>
                  <div className={styles.inputWrap}>
                    <User size={15} className={styles.inputIcon} />
                    <input
                      className="input"
                      style={{ paddingLeft: 38 }}
                      name="name"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={handle}
                      required={mode === 'register'}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className={styles.field}>
            <label>Email</label>
            <div className={styles.inputWrap}>
              <Mail size={15} className={styles.inputIcon} />
              <input
                className="input"
                style={{ paddingLeft: 38 }}
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handle}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Password</label>
            <div className={styles.inputWrap}>
              <Lock size={15} className={styles.inputIcon} />
              <input
                className="input"
                style={{ paddingLeft: 38, paddingRight: 38 }}
                name="password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={handle}
                required
                minLength={6}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(s => !s)}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : null}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className={styles.dividerRow}>
          <div className="divider" style={{ margin: 0, flex: 1 }} />
          <span style={{ color: 'var(--text-muted)', fontSize: 12, padding: '0 12px' }}>or</span>
          <div className="divider" style={{ margin: 0, flex: 1 }} />
        </div>

        <button
          className="btn btn-ghost"
          style={{ width: '100%' }}
          onClick={() => navigate('/map')}
        >
          <MapPin size={15} /> Continue without account
        </button>

        <p className={styles.switch}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            className={styles.switchBtn}
            onClick={() => setMode(m => m === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </motion.div>
    </div>
  )
}
