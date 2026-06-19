import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',  icon: '📊', roles: ['ADMIN','MANAGER','EMPLOYEE'] },
  { to: '/employees',  label: 'Employees',  icon: '👥', roles: ['ADMIN','MANAGER'] },
  { to: '/shifts',     label: 'Shifts',     icon: '🗓️', roles: ['ADMIN','MANAGER','EMPLOYEE'] },
  { to: '/leaves',     label: 'Leaves',     icon: '📋', roles: ['ADMIN','MANAGER','EMPLOYEE'] },
  { to: '/attendance', label: 'Attendance', icon: '📍', roles: ['ADMIN','MANAGER','EMPLOYEE'] },
  { to: '/reports',    label: 'Reports',    icon: '📈', roles: ['ADMIN','MANAGER'] },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const visible = navItems.filter(item => item.roles.includes(user?.role))

  return (
    <aside className="w-64 min-h-screen bg-indigo-900 text-white flex flex-col">
      <div className="px-6 py-5 border-b border-indigo-800">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🕐</span>
          <div>
            <p className="font-bold text-lg leading-tight">ShiftSync Pro</p>
            <p className="text-indigo-300 text-xs">Shift Management</p>
          </div>
        </div>
      </div>
      <div className="px-6 py-4 border-b border-indigo-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-indigo-300 text-xs">{user?.role}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {visible.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
              }`
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-indigo-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-indigo-200 hover:bg-indigo-800 hover:text-white transition-colors"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  )
}
