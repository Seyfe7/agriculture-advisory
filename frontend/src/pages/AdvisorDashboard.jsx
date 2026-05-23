import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const TABS = [
  { id: 'dashboard', icon: '📊', label: 'Overview'   },
  { id: 'reports',   icon: '🔬', label: 'Reports'    },
  { id: 'tips',      icon: '📚', label: 'My Tips'    },
  { id: 'market',    icon: '💹', label: 'Market'     },
]

const CAT_ICONS = {
  planting:'🌱', irrigation:'💧', fertilizer:'🧪',
  pest_control:'🐛', harvest:'🌾', storage:'📦', general:'💡'
}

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

function TipModal({ tip, onClose, onSave }) {
  const [form, setForm] = useState(tip || {
    title:'', content:'', category:'general',
    season:'year_round', crop_name:'', region:''
  })
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault(); setBusy(true)
    try {
      if (tip) { await api.put(`/tips/${tip.id}`, form) }
      else     { await api.post('/tips', form) }
      onSave(tip ? 'Tip updated!' : 'Tip published!')
    } catch (err) {
      onSave(err.response?.data?.errors?.join(', ') || 'Error', false)
    } finally { setBusy(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-title">{tip ? '✏️ Edit Tip' : '📝 New Farming Tip'}</div>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Title *</label>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}
                   required placeholder="e.g. Best Time to Plant Maize" />
          </div>
          <div className="form-group">
            <label>Content *</label>
            <textarea value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))}
                      required rows={5} placeholder="Write detailed farming advice..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                {Object.entries(CAT_ICONS).map(([k,v]) => (
                  <option key={k} value={k}>{v} {k.replace('_',' ')}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Season</label>
              <select value={form.season} onChange={e=>setForm(f=>({...f,season:e.target.value}))}>
                {['spring','summer','autumn','winter','year_round'].map(s => (
                  <option key={s} value={s}>{s.replace('_',' ')}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Crop (Optional)</label>
              <input value={form.crop_name} onChange={e=>setForm(f=>({...f,crop_name:e.target.value}))}
                     placeholder="e.g. Maize" />
            </div>
            <div className="form-group">
              <label>Region (Optional)</label>
              <input value={form.region} onChange={e=>setForm(f=>({...f,region:e.target.value}))}
                     placeholder="e.g. Oromia" />
            </div>
          </div>
          <div className="form-actions" style={{marginTop:16}}>
            <button type="submit" className="btn-green" style={{flex:1}} disabled={busy}>
              {busy ? 'Saving…' : tip ? 'Update Tip' : 'Publish Tip'}
            </button>
            <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdvisorDashboard() {
  const { user, logout } = useAuth()
  const [tab,       setTab]       = useState('dashboard')
  const [dashboard, setDashboard] = useState(null)
  const [reports,   setReports]   = useState([])
  const [tips,      setTips]      = useState([])
  const [prices,    setPrices]    = useState([])
  const [toasts,    setToasts]    = useState([])
  const [modal,     setModal]     = useState(null)
  const [editTip,   setEditTip]   = useState(null)

  const addToast = useCallback((msg, ok=true) => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type: ok?'success':'error' }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  const fetchDashboard = useCallback(async () => {
    try { const { data } = await api.get('/dashboard'); setDashboard(data) } catch {}
  }, [])

  const fetchReports = useCallback(async () => {
    try { const { data } = await api.get('/disease_reports'); setReports(data) } catch {}
  }, [])

  const fetchTips = useCallback(async () => {
    try { const { data } = await api.get('/tips'); setTips(data.filter(t => t.author?.id === user.id)) } catch {}
  }, [user.id])

  const fetchPrices = useCallback(async () => {
    try { const { data } = await api.get('/market_prices'); setPrices(data.summary || []) } catch {}
  }, [])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])
  useEffect(() => { if (tab==='reports') fetchReports() }, [tab, fetchReports])
  useEffect(() => { if (tab==='tips')    fetchTips()    }, [tab, fetchTips])
  useEffect(() => { if (tab==='market')  fetchPrices()  }, [tab, fetchPrices])

  const handleTipSave = (msg, ok=true) => {
    addToast(msg, ok)
    if (ok) { setModal(null); setEditTip(null); fetchTips(); fetchDashboard() }
  }

  const deleteTip = async id => {
    if (!window.confirm('Delete this tip?')) return
    try { await api.delete(`/tips/${id}`); addToast('Tip deleted'); fetchTips() }
    catch { addToast('Error', false) }
  }

  const addPrice = async () => {
    const crop  = prompt('Crop name:')
    if (!crop) return
    const price = prompt('Price (ETB/kg):')
    if (!price) return
    const market = prompt('Market name:')
    if (!market) return
    try {
      await api.post('/market_prices', {
        crop_name:   crop,
        price:       parseFloat(price),
        unit:        'kg',
        market:      market,
        trend:       'stable',
        change_pct:  0,
        recorded_at: new Date().toISOString().split('T')[0]
      })
      addToast('Price added!')
      fetchPrices()
    } catch { addToast('Error adding price', false) }
  }

  const CROP_ICONS = {
    Maize:'🌽', Wheat:'🌾', Rice:'🍚', Tomato:'🍅', Potato:'🥔',
    Coffee:'☕', Tea:'🍵', Bean:'🫘', Onion:'🧅', Teff:'🌾', Sorghum:'🌾'
  }

  return (
    <div className="app-layout">
      <ToastContainer toasts={toasts} remove={id => setToasts(t => t.filter(x=>x.id!==id))} />

      {(modal === 'tip' || editTip) && (
        <TipModal
          tip={editTip}
          onClose={() => { setModal(null); setEditTip(null) }}
          onSave={handleTipSave}
        />
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌾</div>
          <div>
            <div className="sidebar-logo-text">AgriAdvisor</div>
            <div className="sidebar-logo-sub">Advisor Panel</div>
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
            </button>
          ))}
        </div>

        <div className="sidebar-section" style={{marginTop:8}}>
          <div className="sidebar-label">Actions</div>
          <button className="sidebar-item" onClick={() => setModal('tip')}>
            <span className="icon">📝</span> Write Tip
          </button>
          <button className="sidebar-item" onClick={addPrice}>
            <span className="icon">💹</span> Add Price
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Agricultural Advisor</div>
            </div>
          </div>
          <button className="sidebar-item" onClick={logout} style={{color:'#f87171'}}>
            <span className="icon">🚪</span> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">

        {/* ── OVERVIEW ── */}
        {tab === 'dashboard' && dashboard && (
          <>
            <div className="page-header">
              <div className="page-title">📊 Advisor Overview</div>
              <div className="page-subtitle">Monitor farmers and manage advisory content</div>
            </div>
            <div className="page-body">
              <div className="stats-grid">
                {[
                  { icon:'👨‍🌾', label:'Total Farmers',    value: dashboard.summary.total_farmers,   color:'green'  },
                  { icon:'🔬', label:'Disease Reports',   value: dashboard.summary.total_reports,   color:'red'    },
                  { icon:'⏳', label:'Pending Analysis',  value: dashboard.summary.pending_reports, color:'yellow' },
                  { icon:'🚨', label:'Active Diseases',   value: dashboard.summary.active_diseases, color:'red'    },
                  { icon:'📚', label:'My Tips Published', value: dashboard.summary.my_tips,          color:'blue'   },
                ].map((c,i) => (
                  <div key={i} className="stat-card">
                    <div className={`stat-icon-wrap ${c.color}`}>{c.icon}</div>
                    <div className="stat-value">{c.value ?? 0}</div>
                    <div className="stat-label">{c.label}</div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title">🔬 Recent Disease Reports from Farmers</span>
                  <button className="btn-sm" onClick={() => setTab('reports')}>View all →</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Farmer</th><th>Crop</th><th>Disease</th><th>Severity</th><th>Region</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {dashboard.recent_reports?.map(r => (
                        <tr key={r.id}>
                          <td><span className="cell-primary">{r.farmer}</span></td>
                          <td><span className="cell-muted">{r.crop_name}</span></td>
                          <td><span className="cell-primary">{r.disease_name || 'Unknown'}</span></td>
                          <td><span className={`badge ${r.severity}`}>{r.severity}</span></td>
                          <td><span className="cell-muted">{r.region || '—'}</span></td>
                          <td><span className="cell-muted">{new Date(r.created_at).toLocaleDateString()}</span></td>
                        </tr>
                      ))}
                      {!dashboard.recent_reports?.length && (
                        <tr><td colSpan={6}>
                          <div className="empty-state" style={{padding:24}}>No reports yet.</div>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {dashboard.my_tips?.length > 0 && (
                <div className="card">
                  <div className="card-header">
                    <span className="card-title">📚 My Recent Tips</span>
                    <button className="btn-sm" onClick={() => setTab('tips')}>Manage →</button>
                  </div>
                  <div className="card-body">
                    <div style={{display:'flex',flexDirection:'column',gap:10}}>
                      {dashboard.my_tips.map(t => (
                        <div key={t.id} style={{
                          display:'flex',alignItems:'center',gap:12,
                          padding:'10px 14px', background:'#0d1f0d',
                          borderRadius:8, border:'1px solid #2d4a2d'
                        }}>
                          <span style={{fontSize:'1.2rem'}}>{CAT_ICONS[t.category]||'💡'}</span>
                          <div style={{flex:1,fontWeight:600,color:'#e2e8f0',fontSize:'0.875rem'}}>{t.title}</div>
                          <span style={{fontSize:'0.75rem',color:'#475569'}}>❤️ {t.likes}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── REPORTS ── */}
        {tab === 'reports' && (
          <>
            <div className="page-header">
              <div className="page-title">🔬 All Disease Reports</div>
              <div className="page-subtitle">{reports.length} total reports from farmers</div>
            </div>
            <div className="page-body">
              <div className="card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Farmer</th><th>Crop</th><th>Disease</th><th>Severity</th><th>Treatment</th><th>Status</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {reports.map(r => (
                        <tr key={r.id}>
                          <td>
                            <div className="cell-primary">{r.farmer?.name || 'Unknown'}</div>
                            <div className="cell-muted">{r.farmer?.region}</div>
                          </td>
                          <td><span className="cell-primary">{r.crop_name}</span></td>
                          <td><span className="cell-primary">{r.disease_name || 'Unknown'}</span></td>
                          <td><span className={`badge ${r.severity}`}>{r.severity}</span></td>
                          <td>
                            <div style={{maxWidth:200,fontSize:'0.78rem',color:'#64748b',
                                         overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                              {r.treatment}
                            </div>
                          </td>
                          <td><span className={`badge ${r.resolved?'resolved':'diagnosed'}`}>
                            {r.resolved ? 'resolved' : 'active'}
                          </span></td>
                          <td><span className="cell-muted">{new Date(r.created_at).toLocaleDateString()}</span></td>
                        </tr>
                      ))}
                      {reports.length === 0 && (
                        <tr><td colSpan={7}>
                          <div className="empty-state"><div className="empty-icon">🔬</div><p>No reports yet.</p></div>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── TIPS ── */}
        {tab === 'tips' && (
          <>
            <div className="page-header">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div>
                  <div className="page-title">📚 My Farming Tips</div>
                  <div className="page-subtitle">{tips.length} tips published</div>
                </div>
                <button className="btn-green" style={{width:'auto',padding:'10px 20px'}}
                        onClick={() => setModal('tip')}>
                  + Write Tip
                </button>
              </div>
            </div>
            <div className="page-body">
              {tips.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-icon">📝</div>
                    <p>No tips yet. Share your expertise with farmers!</p>
                    <button className="btn-green"
                            style={{width:'auto',padding:'10px 24px',marginTop:14}}
                            onClick={() => setModal('tip')}>
                      Write First Tip
                    </button>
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
                              🌾 {tip.crop_name}
                            </div>
                          )}
                        </div>
                        <span className="badge" style={{background:'rgba(22,163,74,0.1)',color:'#4ade80'}}>
                          {tip.category.replace('_',' ')}
                        </span>
                      </div>
                      <div className="tip-content">{tip.content}</div>
                      <div className="tip-footer">
                        <div style={{display:'flex',gap:8}}>
                          <button className="btn-sm" onClick={() => setEditTip(tip)}>Edit</button>
                          <button className="btn-danger" onClick={() => deleteTip(tip.id)}>Delete</button>
                        </div>
                        <span style={{fontSize:'0.75rem',color:'#475569'}}>❤️ {tip.likes} likes</span>
                      </div>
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
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
                <div>
                  <div className="page-title">💹 Market Prices</div>
                  <div className="page-subtitle">Update commodity prices for farmers</div>
                </div>
                <button className="btn-green" style={{width:'auto',padding:'10px 20px'}}
                        onClick={addPrice}>
                  + Add Price
                </button>
              </div>
            </div>
            <div className="page-body">
              <div className="price-grid">
                {prices.map((p,i) => (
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
                    <div style={{fontSize:'0.72rem',color:'#475569'}}>{p.market}</div>
                  </div>
                ))}
                {prices.length === 0 && (
                  <div className="empty-state" style={{gridColumn:'1/-1'}}>
                    <div className="empty-icon">💹</div>
                    <p>No prices yet. Add market prices for farmers.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

      </main>
    </div>
  )
}