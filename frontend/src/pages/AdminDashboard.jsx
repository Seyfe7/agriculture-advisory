import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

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

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const [tab,       setTab]       = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [users,     setUsers]     = useState([])
  const [reports,   setReports]   = useState([])
  const [toasts,    setToasts]    = useState([])
  const [search,    setSearch]    = useState('')

  const TABS = [
    { id:'overview', icon:'📊', label:'Overview' },
    { id:'users',    icon:'👥', label:'Users'    },
    { id:'reports',  icon:'🔬', label:'Reports'  },
  ]

  const addToast = useCallback((msg, ok=true) => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type: ok?'success':'error' }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  const fetchDashboard = useCallback(async () => {
    try { const { data } = await api.get('/dashboard'); setDashboard(data) } catch {}
  }, [])

  const fetchUsers = useCallback(async () => {
    try { const { data } = await api.get('/users'); setUsers(data) } catch {}
  }, [])

  const fetchReports = useCallback(async () => {
    try { const { data } = await api.get('/disease_reports'); setReports(data) } catch {}
  }, [])

  useEffect(() => { fetchDashboard() }, [fetchDashboard])
  useEffect(() => { if (tab==='users')   fetchUsers()   }, [tab, fetchUsers])
  useEffect(() => { if (tab==='reports') fetchReports() }, [tab, fetchReports])

  const deleteUser = async id => {
    if (!window.confirm('Delete this user?')) return
    try { await api.delete(`/users/${id}`); addToast('User deleted'); fetchUsers(); fetchDashboard() }
    catch { addToast('Error', false) }
  }

  const filteredUsers = users.filter(u =>
    !search ||
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.region||'').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="app-layout">
      <ToastContainer toasts={toasts} remove={id => setToasts(t => t.filter(x=>x.id!==id))} />

      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌾</div>
          <div>
            <div className="sidebar-logo-text">AgriAdvisor</div>
            <div className="sidebar-logo-sub">Admin Panel</div>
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

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>
          <button className="sidebar-item" onClick={logout} style={{color:'#f87171'}}>
            <span className="icon">🚪</span> Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {tab === 'overview' && dashboard && (
          <>
            <div className="page-header">
              <div className="page-title">📊 System Overview</div>
              <div className="page-subtitle">AgriAdvisor platform statistics</div>
            </div>
            <div className="page-body">
              <div className="stats-grid">
                {[
                  { icon:'👥', label:'Total Users',    value: dashboard.summary.total_users,    color:'green'  },
                  { icon:'👨‍🌾', label:'Farmers',       value: dashboard.summary.total_farmers,  color:'green'  },
                  { icon:'👨‍🔬', label:'Advisors',       value: dashboard.summary.total_advisors, color:'blue'   },
                  { icon:'🌾', label:'Total Farms',    value: dashboard.summary.total_farms,    color:'teal'   },
                  { icon:'🌱', label:'Total Crops',    value: dashboard.summary.total_crops,    color:'green'  },
                  { icon:'🔬', label:'Disease Reports',value: dashboard.summary.disease_reports,color:'red'    },
                  { icon:'💹', label:'Market Entries', value: dashboard.summary.market_entries, color:'yellow' },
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
                  <span className="card-title">👥 Recent Users</span>
                  <button className="btn-sm" onClick={() => setTab('users')}>View all →</button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>User</th><th>Email</th><th>Role</th><th>Region</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {dashboard.recent_users?.map(u => (
                        <tr key={u.id}>
                          <td>
                            <div style={{display:'flex',alignItems:'center',gap:10}}>
                              <div className="user-avatar" style={{width:28,height:28,fontSize:'0.7rem'}}>
                                {getInitials(u.name)}
                              </div>
                              <span className="cell-primary">{u.name}</span>
                            </div>
                          </td>
                          <td><span className="cell-muted">{u.email}</span></td>
                          <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                          <td><span className="cell-muted">{u.region || '—'}</span></td>
                          <td><span className="cell-muted">{new Date(u.created_at).toLocaleDateString()}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <div className="page-header">
              <div className="page-title">👥 All Users</div>
              <div className="page-subtitle">{users.length} registered users</div>
            </div>
            <div className="page-body">
              <div className="toolbar">
                <input className="search-input" placeholder="🔍 Search users…"
                       value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>User</th><th>Email</th><th>Role</th><th>Region</th><th>Farms</th><th>Crops</th><th>Reports</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(u => (
                        <tr key={u.id}>
                          <td>
                            <div style={{display:'flex',alignItems:'center',gap:10}}>
                              <div className="user-avatar" style={{width:32,height:32,fontSize:'0.75rem'}}>
                                {getInitials(u.name)}
                              </div>
                              <span className="cell-primary">{u.name}</span>
                            </div>
                          </td>
                          <td><span className="cell-muted">{u.email}</span></td>
                          <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                          <td><span className="cell-muted">{u.region || '—'}</span></td>
                          <td><span className="cell-muted">{u.farms_count}</span></td>
                          <td><span className="cell-muted">{u.crops_count}</span></td>
                          <td><span className="cell-muted">{u.reports_count}</span></td>
                          <td>
                            {u.id !== user.id
                              ? <button className="btn-danger" onClick={() => deleteUser(u.id)}>Remove</button>
                              : <span className="cell-muted" style={{fontSize:'0.78rem'}}>You</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'reports' && (
          <>
            <div className="page-header">
              <div className="page-title">🔬 All Disease Reports</div>
              <div className="page-subtitle">{reports.length} total reports</div>
            </div>
            <div className="page-body">
              <div className="card">
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Farmer</th><th>Crop</th><th>Disease</th><th>Severity</th><th>Status</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {reports.map(r => (
                        <tr key={r.id}>
                          <td>
                            <div className="cell-primary">{r.farmer?.name || '—'}</div>
                            <div className="cell-muted">{r.farmer?.region}</div>
                          </td>
                          <td><span className="cell-primary">{r.crop_name}</span></td>
                          <td><span className="cell-primary">{r.disease_name || 'Unknown'}</span></td>
                          <td><span className={`badge ${r.severity}`}>{r.severity}</span></td>
                          <td><span className={`badge ${r.resolved?'resolved':'diagnosed'}`}>
                            {r.resolved ? 'resolved' : 'active'}
                          </span></td>
                          <td><span className="cell-muted">{new Date(r.created_at).toLocaleDateString()}</span></td>
                        </tr>
                      ))}
                      {reports.length === 0 && (
                        <tr><td colSpan={6}>
                          <div className="empty-state"><div className="empty-icon">🔬</div><p>No reports.</p></div>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}