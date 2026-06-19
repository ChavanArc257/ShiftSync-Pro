import React, { useEffect, useState } from 'react'
import { attendanceApi, employeeApi } from '../services/api'
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts'

export default function ReportsPage() {
  const [employees, setEmployees] = useState([])
  const [selectedEmp, setSelectedEmp] = useState('')
  const [year,  setYear]  = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [empLoading, setEmpLoading] = useState(true)

  useEffect(() => {
    employeeApi.getAll().then(r => { setEmployees(r.data); setEmpLoading(false) }).catch(() => setEmpLoading(false))
  }, [])

  const fetchReport = async () => {
    if (!selectedEmp) return alert('Select an employee')
    setLoading(true)
    try {
      const res = await attendanceApi.getMonthlyReport(selectedEmp, year, month)
      setReport(res.data)
    } catch(e) { alert('Failed to load report') }
    finally { setLoading(false) }
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const years  = [2023, 2024, 2025, 2026]

  const chartData = report ? [
    { name: 'Present',  value: report.presentDays,  fill: '#10b981' },
    { name: 'Absent',   value: report.absentDays,   fill: '#ef4444' },
    { name: 'Half Day', value: report.halfDays,      fill: '#f59e0b' },
    { name: 'On Leave', value: report.leaveDays,     fill: '#6366f1' },
  ] : []

  const pct = report?.attendancePercentage || 0
  const pctColor = pct >= 90 ? 'text-green-600' : pct >= 75 ? 'text-yellow-600' : 'text-red-500'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance Reports</h1>
        <p className="text-gray-500 text-sm mt-1">Generate monthly attendance summary for any employee</p>
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap gap-3 items-end">
        <div className="flex flex-col gap-1">
          <label className="label">Employee</label>
          <select className="input w-52" value={selectedEmp} onChange={e => setSelectedEmp(e.target.value)} disabled={empLoading}>
            <option value="">{empLoading ? 'Loading...' : 'Select employee'}</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="label">Month</label>
          <select className="input w-32" value={month} onChange={e => setMonth(Number(e.target.value))}>
            {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="label">Year</label>
          <select className="input w-28" value={year} onChange={e => setYear(Number(e.target.value))}>
            {years.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <button onClick={fetchReport} disabled={loading} className="btn-primary disabled:opacity-60">
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {/* Report */}
      {report && (
        <div className="space-y-4">
          {/* Header */}
          <div className="card bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-indigo-200 text-sm font-medium">Monthly Report</p>
                <h2 className="text-2xl font-bold mt-1">{report.employeeName}</h2>
                <p className="text-indigo-200 mt-1">{report.month}</p>
              </div>
              <div className="text-right">
                <p className="text-indigo-200 text-sm">Attendance</p>
                <p className={`text-5xl font-bold mt-1 ${pct >= 90 ? 'text-green-300' : pct >= 75 ? 'text-yellow-300' : 'text-red-300'}`}>
                  {pct}%
                </p>
              </div>
            </div>
          </div>

          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label:'Working Days', value: report.totalDays,   color:'bg-gray-50',   text:'text-gray-800' },
              { label:'Present',      value: report.presentDays, color:'bg-green-50',  text:'text-green-700' },
              { label:'Absent',       value: report.absentDays,  color:'bg-red-50',    text:'text-red-700' },
              { label:'Half Days',    value: report.halfDays,    color:'bg-yellow-50', text:'text-yellow-700' },
              { label:'On Leave',     value: report.leaveDays,   color:'bg-blue-50',   text:'text-blue-700' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl p-4 ${s.color} border border-gray-100`}>
                <p className={`text-3xl font-bold ${s.text}`}>{s.value}</p>
                <p className="text-xs text-gray-500 font-medium mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 mb-4">Breakdown</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={48}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" radius={[6,6,0,0]}>
                  {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Attendance Status */}
          <div className="card">
            <h3 className="text-base font-semibold text-gray-800 mb-3">Attendance Status</h3>
            <div className="flex items-center gap-4">
              <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                <div
                  className={`h-4 rounded-full transition-all ${pct >= 90 ? 'bg-green-500' : pct >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
              <span className={`text-lg font-bold ${pctColor}`}>{pct}%</span>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {pct >= 90 ? '🟢 Excellent attendance' : pct >= 75 ? '🟡 Average attendance' : '🔴 Poor attendance — action required'}
            </p>
          </div>
        </div>
      )}

      {!report && !loading && (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-4">📊</span>
          <p className="text-gray-500 font-medium">Select an employee, month and year</p>
          <p className="text-gray-400 text-sm mt-1">then click Generate Report</p>
        </div>
      )}
    </div>
  )
}
