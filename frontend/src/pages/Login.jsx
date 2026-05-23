import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [busy,     setBusy]     = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const u = await login(email, password)
      navigate(`/${u.role}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    } finally { setBusy(false) }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🌾</div>
          <div>
            <div className="auth-logo-text">AgriAdvisor</div>
            <div className="auth-logo-sub">Agriculture Platform</div>
          </div>
        </div>

        <h2>Welcome back</h2>
        <p className="auth-subtitle">Sign in to your farming account</p>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email}
                   onChange={e => setEmail(e.target.value)}
                   placeholder="you@example.com" required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password}
                   onChange={e => setPassword(e.target.value)}
                   placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-green" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p className="auth-foot" style={{ marginTop: 20 }}>
          New farmer? <Link to="/signup">Create account</Link>
        </p>

        <div style={{
          marginTop: 20, padding: '14px 16px',
          background: 'rgba(22,163,74,0.06)',
          border: '1px solid rgba(22,163,74,0.15)',
          borderRadius: 10, fontSize: '0.8rem', color: '#64748b'
        }}>
          <div style={{ color: '#4ade80', fontWeight: 700, marginBottom: 8 }}>
            🔑 Demo Accounts
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div>admin@agri.com / password123 <span style={{color:'#fbbf24',fontSize:'0.72rem'}}>ADMIN</span></div>
            <div>advisor@agri.com / password123 <span style={{color:'#60a5fa',fontSize:'0.72rem'}}>ADVISOR</span></div>
            <div>farmer@agri.com / password123 <span style={{color:'#4ade80',fontSize:'0.72rem'}}>FARMER</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}