import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token  = localStorage.getItem('agri_token')
    const stored = localStorage.getItem('agri_user')
    if (token && stored) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      try { setUser(JSON.parse(stored)) } catch {}
    }
    setLoading(false)
  }, [])

  const persist = (token, user) => {
    localStorage.setItem('agri_token', token)
    localStorage.setItem('agri_user', JSON.stringify(user))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(user)
  }

  const login = async (email, password) => {
    const { data } = await api.post('/login', { email, password })
    persist(data.token, data.user)
    return data.user
  }

  const signup = async (name, email, password, phone, region, role) => {
    const { data } = await api.post('/signup', { name, email, password, phone, region, role })
    persist(data.token, data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('agri_token')
    localStorage.removeItem('agri_user')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}