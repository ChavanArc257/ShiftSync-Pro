import React, { useEffect, useState } from 'react'
import { attendanceApi, employeeApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function AttendancePage() {
  const { user, isManager } = useAuth()
  const [records, setRecords]     = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [filterEmp, setFilterEmp] = useState('')
  const [fromDate, setFromDate]   = useState('')
  const [toDate, setToDate]       = useState('')
  const [checking, setChecking]   = useState(false)
  const [todayRecord, setTodayRecord] = useState(null)

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    setFromDate(today); setToDate(today)
    fetchAll(today, today)
    if (!isManager) fetchTodayRecord()
  }, [])

  const fetchAll = async (from, to) => {
    setLoading(true)
    try {
      const [r, e] = await Promise.allSettled([
        attendanceApi.getByRange(from || fromDate, to || toDate),
        employeeApi.getAll()
      ])
      if (r.status === 'fulfilled') setRecords(r.value.data)
      if (e.status === 'fulfilled') setEmployees(e.value.data)
    } catch(err) { console.error(err) }
    finally { setLoading(false) }
  }

  const fetchTodayRecord = async () => {
    try {
      const res = await attendanceApi.getByEmployee(user?.id)
      const today = new Date().toISOString().split('T')[0]
      const rec = res.data.find(r => r.date === today)
      setTodayRecord(rec || null)
    } catch(e) {}
  }

  const handleCheckIn = async () => {
    setChecking(true)
    try {
      await attendanceApi.checkIn({ employeeId: user?.id })
      fetchTodayRecord()
      fetchAll()
      alert('Checked in successfully!')
    } catch(e) { alert(e.response?.data?.message || 'Check-in failed') }
    finally { setChecking(false) }
  }

  const handleCheckOut = async () => {
    setChecking(true)
    try {
      await attendanceApi.checkOut({ employeeId: user?.id })
      fetchTodayRecord()
      fetchAll()
      alert('Checked out successfully!')
    } catch(e) { alert(e.response?.data?.message || 'Check-out failed') }
    finally { setChecking(false) }
  }

  const handleFilter = () => fetchAll(fromDate, toDate)

  const statusBadge = (s) => ({
    PRESENT: 'badge-present', ABSENT: 'badge-absent',
    HALF_DAY: 'badge-half_day', ON_LEAVE: 'badge-on_leave'
  }[s] || '')

  const filtered = records.filter(r => !filterEmp || String(r.employeeId) === filterEmp)

  const today = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-gray-500 text-sm mt-1">{today}</p>
      </div>

      {/* Check In/Out Card for Employee */}
      {!isManager && (
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Your Attendance Today</h2>
          <div className="flex items-center gap-6 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              {todayRecord ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Check In:</span>
                    <span className="font-semibold text-green-600">{todayRecord.checkIn || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Check Out:</span>
                    <span className="font-semibold text-red-500">{todayRecord.checkOut || 'Not yet'}</span>
                  </div>
                  {todayRecord.hoursWorked && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Hours Worked:</span>
                      <span className="font-semibold text-indigo-600">{todayRecord.hoursWorked}</span>
                    </div>
                  )}
                  <span className={statusBadge(todayRecord.status)}>{todayRecord.status}</span>
                </div>
              ) : (
                <p className="text-gray-400 text-sm">Not checked in yet today</p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleCheckIn}
                disabled={checking || !!todayRecord?.checkIn}
                className="btn-success disabled:opacity-40 flex items-center gap-2"
              >
                ✅ Check In
              </button>
              <button
                onClick={handleCheckOut}
                disabled={checking || !todayRecord?.checkIn || !!todayRecord?.checkOut}
                className="btn-danger disabled:opacity-40 flex items-center gap-2"
              >
                🚪 Check Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card flex flex-wrap gap-3 items-end">
        {isManager && (
          <div className="flex flex-col gap-1">
            <label className="label">Employee</label>
            <select className="input w-44" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
              <option value="">All Employees</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label className="label">From</label>
          <input type="date" className="input w-40" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <label className="label">To</label>
          <input type="date" className="input w-40" value={toDate} onChange={e => setToDate(e.target.value)} />
        </div>
        <button onClick={handleFilter} className="btn-primary">Apply Filter</button>
      </div>

      {/* Summary Cards */}
      {records.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label:'Present',  key:'PRESENT',  color:'green',  icon:'✅' },
            { label:'Absent',   key:'ABSENT',   color:'red',    icon:'❌' },
            { label:'Half Day', key:'HALF_DAY', color:'yellow', icon:'🌗' },
            { label:'On Leave', key:'ON_LEAVE', color:'blue',   icon:'🏖️' },
          ].map(s => (
            <div key={s.key} className="card text-center py-4">
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="text-2xl font-bold text-gray-900">{records.filter(r => r.status === s.key).length}</p>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Employee','Date','Check In','Check Out','Hours Worked','Status'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400">No attendance records found</td></tr>
                ) : filtered.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.employeeName}</td>
                    <td className="px-4 py-3 text-gray-600">{r.date}</td>
                    <td className="px-4 py-3 text-green-600 font-medium">{r.checkIn || '—'}</td>
                    <td className="px-4 py-3 text-red-500 font-medium">{r.checkOut || '—'}</td>
                    <td className="px-4 py-3 text-indigo-600 font-medium">{r.hoursWorked || '—'}</td>
                    <td className="px-4 py-3"><span className={statusBadge(r.status)}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
