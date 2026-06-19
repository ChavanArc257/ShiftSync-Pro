import React, { useEffect, useState } from 'react'
import { employeeApi, shiftApi, leaveApi, attendanceApi } from '../services/api'
import StatCard from '../components/StatCard'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444']

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ employees: 0, shiftsToday: 0, pendingLeaves: 0, presentToday: 0 })
  const [shiftChart, setShiftChart] = useState([])
  const [leaveChart, setLeaveChart] = useState([])
  const [recentShifts, setRecentShifts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const [emps, todayShifts, pending, todayAtt] = await Promise.allSettled([
        employeeApi.getAll(),
        shiftApi.getByDate(today),
        leaveApi.getPending(),
        attendanceApi.getByRange(today, today),
      ])

      const empCount    = emps.status === 'fulfilled' ? emps.value.data.length : 0
      const shiftCount  = todayShifts.status === 'fulfilled' ? todayShifts.value.data.length : 0
      const leaveCount  = pending.status === 'fulfilled' ? pending.value.data.length : 0
      const presentCount= todayAtt.status === 'fulfilled' ? todayAtt.value.data.filter(a => a.status === 'PRESENT').length : 0

      setStats({ employees: empCount, shiftsToday: shiftCount, pendingLeaves: leaveCount, presentToday: presentCount })

      // Shift type breakdown for pie chart
      if (todayShifts.status === 'fulfilled') {
        const shifts = todayShifts.value.data
        const breakdown = ['MORNING','AFTERNOON','NIGHT'].map(t => ({
          name: t,
          value: shifts.filter(s => s.shiftType === t).length
        })).filter(d => d.value > 0)
        setLeaveChart(breakdown)
        setRecentShifts(shifts.slice(0, 5))
      }

      // Weekly shift bar chart (last 7 days)
      const days = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i)
        days.push(d.toISOString().split('T')[0])
      }
      const weekData = await Promise.allSettled(days.map(d => shiftApi.getByDate(d)))
      const chartData = days.map((d, i) => ({
        day: new Date(d).toLocaleDateString('en',{weekday:'short'}),
        shifts: weekData[i].status === 'fulfilled' ? weekData[i].value.data.length : 0
      }))
      setShiftChart(chartData)

    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const shiftBadge = (type) => {
    const map = { MORNING: 'badge-morning', AFTERNOON: 'badge-afternoon', NIGHT: 'badge-night' }
    return map[type] || 'badge-employee'
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-gray-500 text-sm">Loading dashboard...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Welcome back, <span className="font-medium text-indigo-600">{user?.name}</span> — {new Date().toDateString()}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Employees"  value={stats.employees}     icon="👥" color="indigo" sub="Registered" />
        <StatCard title="Shifts Today"     value={stats.shiftsToday}   icon="🗓️" color="blue"   sub="Scheduled" />
        <StatCard title="Pending Leaves"   value={stats.pendingLeaves} icon="📋" color="yellow" sub="Awaiting approval" />
        <StatCard title="Present Today"    value={stats.presentToday}  icon="✅" color="green"  sub="Checked in" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Weekly Shifts Bar Chart */}
        <div className="card xl:col-span-2">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Shifts This Week</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={shiftChart} barSize={32}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="shifts" fill="#6366f1" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Shift Type Pie Chart */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Today's Shift Types</h2>
          {leaveChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={leaveChart} cx="50%" cy="45%" outerRadius={75} dataKey="value" label>
                  {leaveChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No shifts today</div>
          )}
        </div>
      </div>

      {/* Recent Shifts Table */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Today's Shifts</h2>
        {recentShifts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Employee','Department','Shift Type','Start','End','Status'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentShifts.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="py-3 pr-4 font-medium">{s.employeeName}</td>
                    <td className="py-3 pr-4 text-gray-500">—</td>
                    <td className="py-3 pr-4"><span className={shiftBadge(s.shiftType)}>{s.shiftType}</span></td>
                    <td className="py-3 pr-4 text-gray-600">{s.startTime}</td>
                    <td className="py-3 pr-4 text-gray-600">{s.endTime}</td>
                    <td className="py-3"><span className="badge-approved">{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center py-8">No shifts scheduled for today</p>
        )}
      </div>
    </div>
  )
}
