import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(form.email, form.password)
      navigate('/dashboard')
    } catch (_) {}
  }

  const fillDemo = (email, password) => setForm({ email, password })

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-indigo-800 to-indigo-600 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🕐</span>
          </div>
          <h1 className="text-3xl font-bold text-white">ShiftSync Pro</h1>
          <p className="text-indigo-200 mt-1">Employee Shift Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Sign in to your account</h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                className="input"
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 text-base disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wide">Demo Credentials</p>
            <div className="space-y-2">
              {[
                { label: 'Admin',    email: 'admin@shiftsync.com',   pass: 'admin123',   color: 'purple' },
                { label: 'Manager',  email: 'manager@shiftsync.com', pass: 'manager123', color: 'blue'   },
                { label: 'Employee', email: 'emp@shiftsync.com',     pass: 'emp123',     color: 'green'  },
              ].map(d => (
                <button
                  key={d.label}
                  onClick={() => fillDemo(d.email, d.pass)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <span className={`badge-${d.color === 'purple' ? 'admin' : d.color === 'blue' ? 'manager' : 'employee'} mr-2`}>
                    {d.label}
                  </span>
                  <span className="text-xs text-gray-500">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-indigo-200 text-xs mt-6">
          ShiftSync Pro © 2025 — Built with Spring Boot + React
        </p>
      </div>
    </div>
  )
}
