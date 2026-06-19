import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LoginPage      from './pages/LoginPage'
import DashboardPage  from './pages/DashboardPage'
import EmployeesPage  from './pages/EmployeesPage'
import ShiftsPage     from './pages/ShiftsPage'
import LeavesPage     from './pages/LeavesPage'
import AttendancePage from './pages/AttendancePage'
import ReportsPage    from './pages/ReportsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"  element={<DashboardPage />} />
            <Route path="employees"  element={<EmployeesPage />} />
            <Route path="shifts"     element={<ShiftsPage />} />
            <Route path="leaves"     element={<LeavesPage />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="reports"    element={<ReportsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
