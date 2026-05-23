import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts'

const TABS = [
  { id: 'dashboard',  icon: '🏠', label: 'Home'       },
  { id: 'weather',    icon: '🌤️',  label: 'Weather'    },
  { id: 'crops',      icon: '🌱', label: 'My Crops'   },
  { id: 'disease',    icon: '🔬', label: 'Disease'    },
  { id: 'market',     icon: '💹', label: 'Market'     },
  { id: 'tips',       icon: '📚', label: 'Tips'       },
]

function getInitials(name) {
  return name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || '?'
}

function ToastContainer({ toasts, remove }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`} onClick={() => remove(t.id)}>
          {t.type==='success'?'✓':'✕'} {t.msg}
        </div>
      ))}
    </div>
  )
}

function HealthBar({ score }) {
  const color = score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : score >= 40 ? '#fb923c' : '#f87171'
  return (
    <div className="health-bar-wrap">
      <span className="health-label">Health</span>
      <div className="health-bar">
        <div className="health-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="health-score" style={{ color }}>{score}%</span>
    </div>
  )
}

function AddFarmModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name:'', location:'', region:'', size_hectares:'',
    soil_type:'loam', water_source:'rain', description:''
  })
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault(); setBusy(true)
    try {
      await api.post('/farms', form)
      onSave('Farm created!')
    } catch (err) {
      onSave(err.response?.data?.errors?.join(', ') || 'Error', false)
    } finally { setBusy(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">🌾 Add New Farm</div>
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group">
              <label>Farm Name *</label>
              <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                     required placeholder="My Farm" />
            </div>
            <div className="form-group">
              <label>Location *</label>
              <input value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))}
                     required placeholder="City/Town" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Region</label>
              <input value={form.region} onChange={e=>setForm(f=>({...f,region:e.target.value}))}
                     placeholder="Amhara" />
            </div>
            <div className="form-group">
              <label>Size (hectares)</label>
              <input type="number" step="0.1" min="0"
                     value={form.size_hectares} onChange={e=>setForm(f=>({...f,size_hectares:e.target.value}))} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Soil Type</label>
              <select value={form.soil_type} onChange={e=>setForm(f=>({...f,soil_type:e.target.value}))}>
                {['clay','loam','sandy','silt','peat','chalk'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Water Source</label>
              <select value={form.water_source} onChange={e=>setForm(f=>({...f,water_source:e.target.value}))}>
                {['rain','irrigation','river','well','dam'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                      rows={2} placeholder="About your farm..." />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-green" style={{flex:1}} disabled={busy}>
              {busy ? 'Creating…' : 'Create Farm'}
            </button>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AddCropModal({ farms, onClose, onSave }) {
  const [form, setForm] = useState({
    farm_id:'', name:'', variety:'', status:'planted',
    planted_at:'', expected_harvest:'', area_hectares:'',
    season:'summer', notes:''
  })
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault(); setBusy(true)
    try {
      await api.post(`/crops`, { ...form, farm_id: form.farm_id })
      onSave('Crop added!')
    } catch (err) {
      onSave(err.response?.data?.errors?.join(', ') || 'Error', false)
    } finally { setBusy(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">🌱 Add New Crop</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Farm *</label>
            <select value={form.farm_id} onChange={e=>setForm(f=>({...f,farm_id:e.target.value}))} required>
              <option value="">Select farm…</option>
              {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Crop Name *</label>
              <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                     required placeholder="Maize" />
            </div>
            <div className="form-group">
              <label>Variety</label>
              <input value={form.variety} onChange={e=>setForm(f=>({...f,variety:e.target.value}))}
                     placeholder="BH660" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                {['planted','growing','flowering','harvesting','harvested','failed'].map(s =>
                  <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                )}
              </select>
            </div>
            <div className="form-group">
              <label>Season</label>
              <select value={form.season} onChange={e=>setForm(f=>({...f,season:e.target.value}))}>
                {['spring','summer','autumn','winter','year_round'].map(s =>
                  <option key={s} value={s}>{s.replace('_',' ')}</option>
                )}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Planted Date</label>
              <input type="date" value={form.planted_at}
                     onChange={e=>setForm(f=>({...f,planted_at:e.target.value}))} />
            </div>
            <div className="form-group">
              <label>Expected Harvest</label>
              <input type="date" value={form.expected_harvest}
                     onChange={e=>setForm(f=>({...f,expected_harvest:e.target.value}))} />
            </div>
          </div>
          <div className="form-group">
            <label>Area (hectares)</label>
            <input type="number" step="0.1" min="0" value={form.area_hectares}
                   onChange={e=>setForm(f=>({...f,area_hectares:e.target.value}))} />
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))}
                      rows={2} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-green" style={{flex:1}} disabled={busy}>
              {busy ? 'Adding…' : 'Add Crop'}
            </button>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function DiseaseModal({ crops, onClose, onSave }) {
  const [form,      setForm]      = useState({ crop_id:'', crop_name:'', symptoms:'' })
  const [imageData, setImageData] = useState(null)
  const [busy,      setBusy]      = useState(false)
  const [result,    setResult]    = useState(null)

  const handleImage = e => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImageData(reader.result)
    reader.readAsDataURL(file)
  }

  const selectCrop = id => {
    const crop = crops.find(c => c.id === parseInt(id))
    setForm(f => ({ ...f, crop_id: id, crop_name: crop?.name || '' }))
  }

  const submit = async e => {
    e.preventDefault(); setBusy(true)
    try {
      const { data } = await api.post('/disease_reports', {
        crop_id:   form.crop_id,
        crop_name: form.crop_name,
        symptoms:  form.symptoms,
        image_data: imageData
      })
      setResult(data)
    } catch (err) {
      onSave(err.response?.data?.errors?.join(', ') || 'Error', false)
      onClose()
    } finally { setBusy(false) }
  }

  if (result) return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">🔬 AI Diagnosis Result</div>

        <div className={`diagnosis-card ${result.severity}`}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <div className="diagnosis-title">
              {result.disease_name || 'Disease Detected'}
            </div>
            <span className={`badge ${result.severity}`}>{result.severity} severity</span>
          </div>
          <div className="diagnosis-text">{result.ai_diagnosis}</div>
          <div className="treatment-section">
            <div className="treatment-title">💊 Recommended Treatment</div>
            <div className="treatment-text">{result.treatment}</div>
          </div>
        </div>

        <div style={{ marginTop: 16, display:'flex', gap:10 }}>
          <button className="btn-green" style={{flex:1}} onClick={() => { onSave('Disease report saved!'); onClose() }}>
            ✓ Save Report
          </button>
          <button className="btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">🔬 Crop Disease Detection</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Select Crop *</label>
            <select value={form.crop_id} onChange={e => selectCrop(e.target.value)} required>
              <option value="">Choose crop…</option>
              {crops.map(c => <option key={c.id} value={c.id}>{c.name} ({c.farm?.name})</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Describe Symptoms *</label>
            <textarea value={form.symptoms} rows={4}
                      onChange={e=>setForm(f=>({...f,symptoms:e.target.value}))}
                      required placeholder="Describe what you see: yellowing leaves, brown spots, wilting, white powder, etc." />
          </div>
          <div className="form-group">
            <label>Upload Photo (Optional)</label>
            <div className="upload-area" onClick={() => document.getElementById('disease-img').click()}>
              {imageData ? (
                <img src={imageData} alt="crop" style={{ maxHeight:120, borderRadius:8, marginBottom:8 }} />
              ) : (
                <>
                  <div className="upload-icon">📷</div>
                  <div className="upload-text">Click to upload crop photo</div>
                  <div className="upload-sub">JPG, PNG up to 5MB</div>
                </>
              )}
            </div>
            <input id="disease-img" type="file" accept="image/*"
                   onChange={handleImage} style={{display:'none'}} />
          </div>
          <div style={{
            padding:'12px 14px', background:'rgba(22,163,74,0.06)',
            border:'1px solid rgba(22,163,74,0.15)', borderRadius:8,
            fontSize:'0.82rem', color:'#64748b', marginBottom:14
          }}>
            🤖 Our AI will analyze your symptoms and provide diagnosis with treatment recommendations.
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-green" style={{flex:1}} disabled={busy}>
              {busy ? '🔍 Analyzing…' : '🔬 Analyze Disease'}
            </button>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#122012', border: '1px solid #2d4a2d',
      borderRadius: 8, padding: '10px 14px', fontSize: '0.82rem'
    }}>
      <div style={{ color: '#64748b', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  )
}

export default function FarmerDashboard() {
  const { user, logout } = useAuth()
  const [tab,         setTab]         = useState('dashboard')
  const [dashboard,   setDashboard]   = useState(null)
  const [weather,     setWeather]     = useState(null)
  const [advice,      setAdvice]      = useState([])
  const [crops,       setCrops]       = useState([])
  const [farms,       setFarms]       = useState([])
  const [reports,     setReports]     = useState([])
  const [prices,      setPrices]      = useState([])
  const [priceSummary,setPriceSummary]= useState([])
  const [trends,      setTrends]      = useState([])
  const [tips,        setTips]        = useState([])
  const [toasts,      setToasts]      = useState([])
  const [modal,       setModal]       = useState(null)
  const [loading,     setLoading]     = useState({})
  const [selectedCrop,setSelectedCrop]= useState('Maize')
  const [tipFilter,   setTipFilter]   = useState('')
  const [location,    setLocation]    = useState(user?.region || 'Addis Ababa')

  const addToast = useCallback((msg, ok=true) => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type: ok?'success':'error' }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  const setLoad = (key, val) => setLoading(l => ({ ...l, [key]: val }))

  const fetchDashboard = useCallback(async () => {
    try { const { data } = await api.get('/dashboard'); setDashboard(data) } catch {}
  }, [])

  const fetchWeather = useCallback(async () => {
    setLoad('weather', true)
    try {
      const { data } = await api.get('/weather/advice', { params: { location } })
      setWeather(data.weather)
      setAdvice(data.advice)
    } catch {} finally { setLoad('weather', false) }
  }, [location])

  const fetchCrops = useCallback(async () => {
    try {
      const [cropsRes, farmsRes] = await Promise.all([
        api.get('/crops'), api.get('/farms')
      ])
      setCrops(cropsRes.data)
      setFarms(farmsRes.data)
    } catch {}
  }, [])

  const fetchReports = useCallback(async () => {
    try { const { data } = await api.get('/disease_reports'); setReports(data) } catch {}
  }, [])

  const fetchPrices = useCallback(async () => {
    setLoad('prices', true)
    try {
      const [pricesRes, trendsRes] = await Promise.all([
        api.get('/market_prices'),
        api.get('/market_prices/trends', { params: { crop: selectedCrop } })
      ])
      setPriceSummary(pricesRes.data.summary || [])
      setTrends(trendsRes.data.prices || [])
    } catch {} finally { setLoad('prices', false) }
  }, [selectedCrop])

  const fetchTips = useCallback(async () => {
    try {
      const { data } = await api.get('/tips', {
        params: { category: tipFilter || undefined }
      })
      setTips(data)
    } catch {}
  }, [tipFilter])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])
  useEffect(() => { if (tab==='weather') fetchWeather() }, [tab, fetchWeather])
  useEffect(() => { if (tab==='crops')   fetchCrops()   }, [tab, fetchCrops])
  useEffect(() => { if (tab==='disease') { fetchReports(); fetchCrops() } }, [tab])
  useEffect(() => { if (tab==='market')  fetchPrices()  }, [tab, fetchPrices, selectedCrop])
  useEffect(() => { if (tab==='tips')    fetchTips()    }, [tab, fetchTips, tipFilter])

  const handleModalSave = (msg, ok=true) => {
    addToast(msg, ok)
    if (ok) {
      setModal(null)
      fetchDashboard()
      if (tab==='crops')   fetchCrops()
      if (tab==='disease') fetchReports()
    }
  }

  const deleteCrop = async id => {
    if (!window.confirm('Remove this crop?')) return
    try { await api.delete(`/crops/${id}`); addToast('Crop removed'); fetchCrops(); fetchDashboard() }
    catch { addToast('Error', false) }
  }

  const CROP_ICONS = {
    Maize:'🌽', Wheat:'🌾', Rice:'🍚', Tomato:'🍅', Potato:'🥔',
    Coffee:'☕', Tea:'🍵', Bean:'🫘', Onion:'🧅', Teff:'🌾',
    Sorghum:'🌾', Barley:'🌾', Cassava:'🥕'
  }

  const CAT_ICONS = {
    planting:'🌱', irrigation:'💧', fertilizer:'🧪',
    pest_control:'🐛', harvest:'🌾', storage:'📦', general:'💡'
  }

  return (
    <div className="app-layout">
      <ToastContainer toasts={toasts} remove={id => setToasts(t => t.filter(x=>x.id!==id))} />

      {modal === 'farm'    && <AddFarmModal farms={farms} onClose={() => setModal(null)} onSave={handleModalSave} />}
      {modal === 'crop'    && <AddCropModal farms={farms} onClose={() => setModal(null)} onSave={handleModalSave} />}
      {modal === 'disease' && <DiseaseModal crops={crops} onClose={() => setModal(null)} onSave={handleModalSave} />}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌾</div>
          <div>
            <div className="sidebar-logo-text">AgriAdvisor</div>
            <div className="sidebar-logo-sub">Farmer Portal</div>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Navigation</div>
          {TABS.map(t => (
            <button key={t.id}
                    className={`sidebar-item ${tab===t.id?'active':''}`}
                    onClick={() => setTab(t.id)}>
              <span className="icon">{t.icon}</span>
              {t.label}
              {t.id==='disease' && reports.filter(r=>!r.resolved).length > 0 && (
                <span style={{marginLeft:'auto',background:'#dc2626',color:'#fff',
                              borderRadius:'99px',fontSize:'0.65rem',fontWeight:700,padding:'1px 7px'}}>
                  {reports.filter(r=>!r.resolved).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="sidebar-section" style={{ marginTop: 8 }}>
          <div className="sidebar-label">Quick Add</div>
          <button className="sidebar-item" onClick={() => setModal('farm')}>
            <span className="icon">➕</span> New Farm
          </button>
          <button className="sidebar-item" onClick={() => setModal('crop')}>
            <span className="icon">🌱</span> Add Crop
          </button>
          <button className="sidebar-item" onClick={() => setModal('disease')}>
            <span className="icon">🔬</span> Check Disease
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.region || 'Farmer'}</div>
            </div>
          </div>
          <button className="sidebar-item" onClick={logout} style={{color:'#f87171'}}>
            <span className="icon">🚪</span> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">

        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <>
            <div className="page-header">
              <div className="page-title">🌾 Good day, {user?.name?.split(' ')[0]}!</div>
              <div className="page-subtitle">
                {new Date().toLocaleDateString('en-US', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}
                {user?.region ? ` · ${user.region}` : ''}
              </div>
            </div>
            <div className="page-body">
              {dashboard && (
                <>
                  <div className="stats-grid">
                    {[
                      { icon:'🌾', label:'My Farms',       value: dashboard.summary.total_farms,     color:'green'  },
                      { icon:'🌱', label:'Total Crops',     value: dashboard.summary.total_crops,     color:'green'  },
                      { icon:'🌿', label:'Active Crops',    value: dashboard.summary.active_crops,    color:'teal'   },
                      { icon:'🔴', label:'Active Diseases', value: dashboard.summary.active_diseases, color:'red'    },
                      { icon:'⚠️', label:'Overdue Harvest', value: dashboard.summary.crops_overdue,   color:'yellow' },
                    ].map((c,i) => (
                      <div key={i} className="stat-card">
                        <div className={`stat-icon-wrap ${c.color}`}>{c.icon}</div>
                        <div className="stat-value">{c.value ?? 0}</div>
                        <div className="stat-label">{c.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Active crops */}
                  {dashboard.active_crops?.length > 0 && (
                    <div className="card">
                      <div className="card-header">
                        <span className="card-title">🌱 Active Crops</span>
                        <button className="btn-sm" onClick={() => setTab('crops')}>View all →</button>
                      </div>
                      <div className="card-body">
                        <div className="crops-grid">
                          {dashboard.active_crops.map(c => (
                            <div key={c.id} className="crop-card">
                              <div className="crop-card-header">
                                <div>
                                  <div className="crop-name">{c.name}</div>
                                  <div className="crop-variety">{c.farm}</div>
                                </div>
                                <span className={`badge ${c.status}`}>{c.status}</span>
                              </div>
                              <div className="crop-card-body">
                                <HealthBar score={c.health_score} />
                                {c.days_to_harvest !== null && (
                                  <div style={{fontSize:'0.78rem', color: c.overdue ? '#f87171' : '#64748b'}}>
                                    {c.overdue ? '⚠️ Harvest overdue!' : `🗓 ${c.days_to_harvest} days to harvest`}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Market highlights */}
                  {dashboard.market_highlights?.length > 0 && (
                    <div className="card">
                      <div className="card-header">
                        <span className="card-title">💹 Market Prices Today</span>
                        <button className="btn-sm" onClick={() => setTab('market')}>Full market →</button>
                      </div>
                      <div className="card-body">
                        <div className="price-grid">
                          {dashboard.market_highlights.slice(0,6).map((p,i) => (
                            <div key={i} className="price-card">
                              <div className="price-crop">{CROP_ICONS[p.crop]||'🌾'} {p.crop}</div>
                              <div>
                                <div className="price-value">{parseFloat(p.price).toFixed(2)}</div>
                                <div className="price-unit">ETB/{p.unit}</div>
                              </div>
                              <div className="price-meta">
                                <span className={`badge ${p.trend}`}>{p.trend}</span>
                                <span className={p.change > 0 ? 'trend-up' : p.change < 0 ? 'trend-down' : 'trend-flat'}>
                                  {p.change > 0 ? '↑' : p.change < 0 ? '↓' : '→'} {Math.abs(p.change)}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recent disease reports */}
                  {dashboard.recent_reports?.length > 0 && (
                    <div className="card">
                      <div className="card-header">
                        <span className="card-title">🔬 Recent Disease Reports</span>
                        <button className="btn-sm" onClick={() => setTab('disease')}>View all →</button>
                      </div>
                      <div className="card-body">
                        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                          {dashboard.recent_reports.map(r => (
                            <div key={r.id} style={{
                              display:'flex', alignItems:'center', gap:12,
                              padding:'12px 14px', background:'#0d1f0d',
                              borderRadius:8, border:'1px solid #2d4a2d'
                            }}>
                              <div style={{ fontSize:'1.4rem' }}>
                                {r.severity==='critical'?'🚨':r.severity==='high'?'⚠️':r.severity==='medium'?'🟡':'🟢'}
                              </div>
                              <div style={{ flex:1 }}>
                                <div style={{ fontWeight:600, color:'#e2e8f0', fontSize:'0.875rem' }}>
                                  {r.disease_name || 'Unknown'} on {r.crop_name}
                                </div>
                                <div style={{ fontSize:'0.78rem', color:'#64748b' }}>
                                  {new Date(r.created_at).toLocaleDateString()}
                                </div>
                              </div>
                              <span className={`badge ${r.resolved ? 'resolved' : r.severity}`}>
                                {r.resolved ? 'resolved' : r.severity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {/* ── WEATHER ── */}
        {tab === 'weather' && (
          <>
            <div className="page-header">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div>
                  <div className="page-title">🌤️ Weather & Farming Advice</div>
                  <div className="page-subtitle">Real-time weather with AI farming recommendations</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <input className="search-input" style={{width:180}}
                         placeholder="Location..."
                         value={location}
                         onChange={e => setLocation(e.target.value)} />
                  <button className="btn-green" style={{width:'auto',padding:'9px 16px'}}
                          onClick={fetchWeather}>
                    Update
                  </button>
                </div>
              </div>
            </div>

            <div className="page-body">
              {loading.weather ? (
                <div className="loading">⏳ Fetching weather data…</div>
              ) : weather ? (
                <>
                  <div className="weather-card">
                    <div className="weather-main">
                      <div>
                        <div className="weather-temp">{weather.temperature}°C</div>
                        <div className="weather-desc">{weather.description}</div>
                        <div className="weather-loc">📍 {weather.location}</div>
                        {weather.mock && (
                          <div style={{fontSize:'0.72rem',color:'#475569',marginTop:4}}>
                            Demo data — add WEATHER_API_KEY for live data
                          </div>
                        )}
                      </div>
                      <div style={{fontSize:'5rem'}}>
                        {weather.condition==='Sunny'||weather.condition==='Clear'?'☀️':
                         weather.condition==='Rainy'?'🌧️':
                         weather.condition==='Cloudy'?'☁️':'⛅'}
                      </div>
                    </div>

                    <div className="weather-stats">
                      {[
                        { label:'Humidity',   value:`${weather.humidity}%`,          icon:'💧' },
                        { label:'Wind',       value:`${weather.wind_speed} km/h`,     icon:'💨' },
                        { label:'Rainfall',   value:`${weather.rainfall} mm`,         icon:'🌧️' },
                        { label:'Feels Like', value:`${weather.feels_like}°C`,        icon:'🌡️' },
                        { label:'Pressure',   value:`${weather.pressure} hPa`,        icon:'📊' },
                      ].map((s,i) => (
                        <div key={i} className="weather-stat">
                          <div style={{fontSize:'1.2rem',marginBottom:4}}>{s.icon}</div>
                          <div className="weather-stat-value">{s.value}</div>
                          <div className="weather-stat-label">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{fontSize:'0.875rem',fontWeight:600,color:'#4ade80',marginBottom:8}}>
                    🤖 AI Farming Advice for Today
                  </div>
                  <div className="advice-grid">
                    {advice.map((a,i) => (
                      <div key={i} className={`advice-card ${a.type}`}>
                        <div className="advice-icon">{a.icon}</div>
                        <div>
                          <div className="advice-title">{a.title}</div>
                          <div className="advice-text">{a.message}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">🌤️</div>
                    <p>Click "Update" to load weather data for your location.</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── CROPS ── */}
        {tab === 'crops' && (
          <>
            <div className="page-header">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div>
                  <div className="page-title">🌱 My Crops</div>
                  <div className="page-subtitle">{crops.length} crops across {farms.length} farms</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <button className="btn-outline" onClick={() => setModal('farm')}>+ Farm</button>
                  <button className="btn-green" style={{width:'auto',padding:'10px 20px'}}
                          onClick={() => setModal('crop')}>
                    + Add Crop
                  </button>
                </div>
              </div>
            </div>

            <div className="page-body">
              {farms.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">🌾</div>
                    <p>No farms yet. Add your first farm to get started.</p>
                    <button className="btn-green"
                            style={{width:'auto',padding:'10px 24px',marginTop:14}}
                            onClick={() => setModal('farm')}>
                      + Add Farm
                    </button>
                  </div>
                </div>
              ) : crops.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">🌱</div>
                    <p>No crops added yet.</p>
                    <button className="btn-green"
                            style={{width:'auto',padding:'10px 24px',marginTop:14}}
                            onClick={() => setModal('crop')}>
                      + Add First Crop
                    </button>
                  </div>
                </div>
              ) : (
                <div className="crops-grid">
                  {crops.map(crop => (
                    <div key={crop.id} className="crop-card">
                      <div className="crop-card-header">
                        <div>
                          <div className="crop-name">
                            {CROP_ICONS[crop.name]||'🌾'} {crop.name}
                          </div>
                          <div className="crop-variety">
                            {crop.variety && `${crop.variety} · `}{crop.farm?.name}
                          </div>
                        </div>
                        <span className={`badge ${crop.status}`}>{crop.status}</span>
                      </div>

                      <div className="crop-card-body">
                        <HealthBar score={crop.health_score} />
                        <div className="crop-meta">
                          {crop.area_hectares && <span>📐 {crop.area_hectares} ha</span>}
                          {crop.season && <span>🗓 {crop.season}</span>}
                          {crop.planted_at && (
                            <span>🌱 {new Date(crop.planted_at).toLocaleDateString()}</span>
                          )}
                        </div>
                        {crop.days_to_harvest !== null && (
                          <div style={{
                            fontSize:'0.78rem', fontWeight:600,
                            color: crop.overdue ? '#f87171' : crop.days_to_harvest <= 7 ? '#fbbf24' : '#4ade80'
                          }}>
                            {crop.overdue ? '⚠️ Harvest overdue!' :
                             crop.days_to_harvest === 0 ? '🎉 Harvest today!' :
                             `🗓 ${crop.days_to_harvest} days to harvest`}
                          </div>
                        )}
                        {crop.notes && (
                          <div style={{fontSize:'0.75rem',color:'#475569',lineHeight:1.4}}>
                            📝 {crop.notes}
                          </div>
                        )}
                      </div>

                      <div className="crop-card-footer">
                        <button className="btn-sm" style={{flex:1}}
                                onClick={() => { setModal('disease'); setTab('disease') }}>
                          🔬 Check Disease
                        </button>
                        <button className="btn-danger" onClick={() => deleteCrop(crop.id)}>
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── DISEASE ── */}
        {tab === 'disease' && (
          <>
            <div className="page-header">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div>
                  <div className="page-title">🔬 Disease Detection</div>
                  <div className="page-subtitle">AI-powered crop disease diagnosis</div>
                </div>
                <button className="btn-green" style={{width:'auto',padding:'10px 20px'}}
                        onClick={() => setModal('disease')}>
                  + New Analysis
                </button>
              </div>
            </div>

            <div className="page-body">
              <div style={{
                padding:'16px 20px', background:'rgba(22,163,74,0.06)',
                border:'1px solid rgba(22,163,74,0.15)', borderRadius:12,
                fontSize:'0.875rem', color:'#64748b', lineHeight:1.6
              }}>
                <div style={{color:'#4ade80',fontWeight:700,marginBottom:6}}>
                  🤖 How Disease Detection Works
                </div>
                Describe the symptoms you see on your crops (yellowing, brown spots, wilting, white powder, etc.).
                Our AI analyzes your description against a database of common crop diseases and provides
                diagnosis with treatment recommendations. Works best for: Maize, Wheat, Tomato, Potato, Bean, Coffee.
              </div>

              {reports.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">🔬</div>
                    <p>No disease reports yet. Analyze a crop to get started.</p>
                    <button className="btn-green"
                            style={{width:'auto',padding:'10px 24px',marginTop:14}}
                            onClick={() => setModal('disease')}>
                      + Analyze Disease
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{display:'flex',flexDirection:'column',gap:12}}>
                  {reports.map(r => (
                    <div key={r.id} className={`diagnosis-card ${r.severity}`}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:10,marginBottom:12}}>
                        <div>
                          <div className="diagnosis-title">
                            {r.disease_name || 'Unknown Disease'} on {r.crop_name}
                          </div>
                          <div style={{fontSize:'0.78rem',color:'#64748b'}}>
                            Reported: {new Date(r.created_at).toLocaleDateString()}
                            {r.crop && ` · Farm: ${r.crop.name}`}
                          </div>
                        </div>
                        <div style={{display:'flex',gap:8,alignItems:'center'}}>
                          <span className={`badge ${r.severity}`}>{r.severity}</span>
                          <span className={`badge ${r.resolved?'resolved':'pending'}`}>
                            {r.resolved ? 'resolved' : 'active'}
                          </span>
                        </div>
                      </div>

                      {r.symptoms && (
                        <div style={{fontSize:'0.82rem',color:'#94a3b8',marginBottom:10}}>
                          <strong style={{color:'#64748b'}}>Symptoms: </strong>{r.symptoms}
                        </div>
                      )}

                      <div className="diagnosis-text">{r.ai_diagnosis}</div>

                      {r.treatment && (
                        <div className="treatment-section">
                          <div className="treatment-title">💊 Treatment</div>
                          <div className="treatment-text">{r.treatment}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── MARKET ── */}
        {tab === 'market' && (
          <>
            <div className="page-header">
              <div className="page-title">💹 Market Prices</div>
              <div className="page-subtitle">Live agricultural commodity prices</div>
            </div>

            <div className="page-body">
              {/* Price grid */}
              <div className="price-grid">
                {priceSummary.map((p,i) => (
                  <div key={i} className="price-card"
                       style={{ cursor:'pointer', borderColor: selectedCrop===p.crop ? '#16a34a' : '' }}
                       onClick={() => setSelectedCrop(p.crop)}>
                    <div className="price-crop">{CROP_ICONS[p.crop]||'🌾'} {p.crop}</div>
                    <div>
                      <div className="price-value">{parseFloat(p.price).toFixed(2)}</div>
                      <div className="price-unit">ETB/{p.unit}</div>
                    </div>
                    <div className="price-meta">
                      <span className={`badge ${p.trend}`}>{p.trend}</span>
                      <span className={p.change > 0 ? 'trend-up' : p.change < 0 ? 'trend-down' : 'trend-flat'}>
                        {p.change > 0 ? '↑' : p.change < 0 ? '↓' : '→'} {Math.abs(p.change)}%
                      </span>
                    </div>
                    <div style={{fontSize:'0.72rem',color:'#475569'}}>{p.market}</div>
                  </div>
                ))}
              </div>

              {/* Trend chart */}
              {trends.length > 0 && (
                <div className="chart-wrap">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,flexWrap:'wrap',gap:10}}>
                    <div style={{fontWeight:600,color:'#e2e8f0'}}>
                      📈 {selectedCrop} Price Trend (Last 30 days)
                    </div>
                    <select className="filter-select" value={selectedCrop}
                            onChange={e => setSelectedCrop(e.target.value)}>
                      {['Maize','Wheat','Teff','Tomato','Potato','Onion','Coffee','Bean','Sorghum','Barley'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={trends} margin={{top:5,right:10,left:0,bottom:5}}>
                      <defs>
                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#16a34a" stopOpacity={0}   />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                      <XAxis dataKey="date" tick={{fill:'#64748b',fontSize:11}}
                             axisLine={false} tickLine={false}
                             tickFormatter={d => new Date(d).toLocaleDateString('en',{month:'short',day:'numeric'})} />
                      <YAxis tick={{fill:'#64748b',fontSize:11}} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="price" name={`${selectedCrop} (ETB/kg)`}
                            stroke="#16a34a" fill="url(#priceGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── TIPS ── */}
        {tab === 'tips' && (
          <>
            <div className="page-header">
              <div className="page-title">📚 Farming Tips</div>
              <div className="page-subtitle">Expert advice from agricultural advisors</div>
            </div>

            <div className="page-body">
              <div className="toolbar">
                <select className="filter-select" value={tipFilter}
                        onChange={e => setTipFilter(e.target.value)}>
                  <option value="">All Categories</option>
                  {['planting','irrigation','fertilizer','pest_control','harvest','storage','general'].map(c => (
                    <option key={c} value={c}>{CAT_ICONS[c]} {c.replace('_',' ')}</option>
                  ))}
                </select>
              </div>

              {tips.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">📚</div>
                    <p>No tips available yet.</p>
                  </div>
                </div>
              ) : (
                <div className="tips-grid">
                  {tips.map(tip => (
                    <div key={tip.id} className="tip-card">
                      <div style={{display:'flex',gap:8,alignItems:'flex-start',flexWrap:'wrap'}}>
                        <span style={{fontSize:'1.2rem'}}>{CAT_ICONS[tip.category]||'💡'}</span>
                        <div style={{flex:1}}>
                          <div className="tip-title">{tip.title}</div>
                          {tip.crop_name && (
                            <div style={{fontSize:'0.72rem',color:'#4ade80',marginTop:2}}>
                              {CROP_ICONS[tip.crop_name]||'🌾'} {tip.crop_name}
                            </div>
                          )}
                        </div>
                        <span className={`badge`} style={{background:'rgba(22,163,74,0.1)',color:'#4ade80'}}>
                          {tip.category.replace('_',' ')}
                        </span>
                      </div>
                      <div className="tip-content">{tip.content}</div>
                      <div className="tip-footer">
                        <span className="tip-author">
                          👨‍🔬 {tip.author?.name}
                          {tip.season && ` · ${tip.season}`}
                        </span>
                        <span style={{fontSize:'0.75rem',color:'#475569'}}>
                          {new Date(tip.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

      </main>
    </div>
  )
}