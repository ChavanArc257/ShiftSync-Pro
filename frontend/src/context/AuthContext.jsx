import React, { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('shiftsync_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const login = async (email, password) => {
    setLoading(true)
    setError('')
    try {
      await authApi.login(email, password)
      // After session login, fetch current user info
      const res = await authApi.me()
      const userData = res.data
      setUser(userData)
      localStorage.setItem('shiftsync_user', JSON.stringify(userData))
      return userData
    } catch (err) {
      setError('Invalid email or password')
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (_) {}
    setUser(null)
    localStorage.removeItem('shiftsync_user')
  }

  const isAdmin    = user?.role === 'ADMIN'
  const isManager  = user?.role === 'MANAGER' || user?.role === 'ADMIN'
  const isEmployee = !!user

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error, isAdmin, isManager, isEmployee }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
