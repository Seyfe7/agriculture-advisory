import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login    from './pages/Login'
import Signup   from './pages/Signup'
import FarmerDashboard  from './pages/FarmerDashboard'
import AdvisorDashboard from './pages/AdvisorDashboard'
import AdminDashboard   from './pages/AdminDashboard'

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Loading…</div>
  if (!user)   return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role))
    return <Navigate to={`/${user.role}`} replace />
  return children
}

function RoleRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Loading…</div>
  if (!user)   return <Navigate to="/login" replace />
  return <Navigate to={`/${user.role}`} replace />
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Loading…</div>

  return (
    <Routes>
      <Route path="/login"  element={!user ? <Login />  : <RoleRedirect />} />
      <Route path="/signup" element={!user ? <Signup /> : <RoleRedirect />} />

      <Route path="/farmer/*" element={
        <PrivateRoute roles={['farmer']}>
          <FarmerDashboard />
        </PrivateRoute>
      } />

      <Route path="/advisor/*" element={
        <PrivateRoute roles={['advisor']}>
          <AdvisorDashboard />
        </PrivateRoute>
      } />

      <Route path="/admin/*" element={
        <PrivateRoute roles={['admin']}>
          <AdminDashboard />
        </PrivateRoute>
      } />

      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  )
}