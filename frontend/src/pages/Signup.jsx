import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, Link } from 'react-router-dom'

const REGIONS = [
  'Addis Ababa','Amhara','Oromia','Tigray','SNNPR',
  'Somali','Afar','Benishangul-Gumuz','Gambela','Harari','Dire Dawa'
]

export default function Signup() {
  const [form,  setForm]  = useState({ name:'', email:'', password:'', phone:'', region:'', role:'farmer' })
  const [error, setError] = useState('')
  const [busy,  setBusy]  = useState(false)
  const { signup } = useAuth()
  const navigate   = useNavigate()

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const u = await signup(form.name, form.email, form.password, form.phone, form.region, form.role)
      navigate(`/${u.role}`)
    } catch (err) {
      setError(err.response?.data?.errors?.join(', ') || 'Signup failed')
    } finally { setBusy(false) }
  }

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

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

        <h2>Join AgriAdvisor</h2>
        <p className="auth-subtitle">Get farming advice, detect diseases, track markets</p>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={change}
                   placeholder="Abebe Farmer" required autoFocus />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={change}
                   placeholder="you@example.com" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={change}
                     placeholder="+251 911 000 000" />
            </div>
            <div className="form-group">
              <label>Region</label>
              <select name="region" value={form.region} onChange={change}>
                <option value="">Select region</option>
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Account Type</label>
            <select name="role" value={form.role} onChange={change}>
              <option value="farmer">🌾 Farmer — manage my farm</option>
              <option value="advisor">👨‍🔬 Agricultural Advisor</option>
            </select>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={change}
                   placeholder="At least 6 characters" required />
          </div>
          <button type="submit" className="btn-green" disabled={busy}>
            {busy ? 'Creating…' : 'Create Account →'}
          </button>
        </form>

        <p className="auth-foot" style={{ marginTop: 20 }}>
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}