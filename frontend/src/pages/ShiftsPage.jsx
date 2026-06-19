import React, { useEffect, useState } from 'react'
import { shiftApi, employeeApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

const SHIFT_TYPES   = ['MORNING','AFTERNOON','NIGHT']
const SHIFT_STATUSES= ['SCHEDULED','COMPLETED','CANCELLED']
const emptyForm     = { employeeId:'', shiftDate:'', startTime:'', endTime:'', shiftType:'MORNING', notes:'' }

const defaultTimes = {
  MORNING:   { startTime:'06:00', endTime:'14:00' },
  AFTERNOON: { startTime:'14:00', endTime:'22:00' },
  NIGHT:     { startTime:'22:00', endTime:'06:00' },
}

export default function ShiftsPage() {
  const { isManager } = useAuth()
  const [shifts, setShifts]       = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm]           = useState(emptyForm)
  const [filterEmp, setFilterEmp] = useState('')
  const [filterDate, setFilterDate]= useState('')
  const [filterType, setFilterType]= useState('ALL')
  const [conflict, setConflict]   = useState(null)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [weeklyEmpId, setWeeklyEmpId] = useState('')
  const [weeklyStart, setWeeklyStart] = useState('')
  const [showWeekly, setShowWeekly]   = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const today = new Date().toISOString().split('T')[0]
      const past  = new Date(Date.now() - 30*24*60*60*1000).toISOString().split('T')[0]
      const [s, e] = await Promise.all([
        shiftApi.getByRange(past, today),
        employeeApi.getAll()
      ])
      setShifts(s.data)
      setEmployees(e.data)
    } catch(err) { console.error(err) }
    finally { setLoading(false) }
  }

  const handleTypeChange = (type) => {
    setForm(f => ({ ...f, shiftType: type, ...defaultTimes[type] }))
  }

  const handleSave = async () => {
    setSaving(true); setError('')
    try {
      await shiftApi.create(form)
      setShowModal(false)
      setForm(emptyForm)
      fetchAll()
    } catch(e) {
      setError(e.response?.data?.message || 'Failed to create shift')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this shift?')) return
    try { await shiftApi.delete(id); fetchAll() }
    catch(e) { alert('Delete failed') }
  }

  const handleStatusChange = async (id, status) => {
    try { await shiftApi.updateStatus(id, status); fetchAll() }
    catch(e) { alert('Status update failed') }
  }

  const handleConflictCheck = async () => {
    if (!filterEmp) return alert('Select an employee first')
    try {
      const res = await shiftApi.checkConflict(filterEmp)
      setConflict(res.data)
    } catch(e) { setConflict('Error checking conflicts') }
  }

  const handleGenerateWeekly = async () => {
    if (!weeklyEmpId || !weeklyStart) return alert('Fill employee and start date')
    try {
      await shiftApi.generateWeekly(weeklyEmpId, weeklyStart)
      setShowWeekly(false)
      fetchAll()
      alert('Weekly shifts generated!')
    } catch(e) { alert('Failed to generate shifts') }
  }

  const shiftBadge = (t) => ({ MORNING:'badge-morning', AFTERNOON:'badge-afternoon', NIGHT:'badge-night' }[t] || '')
  const statusBadge= (s) => ({ SCHEDULED:'badge-pending', COMPLETED:'badge-approved', CANCELLED:'badge-rejected' }[s] || '')

  const filtered = shifts.filter(s => {
    const matchEmp  = !filterEmp  || String(s.employeeId) === filterEmp
    const matchDate = !filterDate || s.shiftDate === filterDate
    const matchType = filterType === 'ALL' || s.shiftType === filterType
    return matchEmp && matchDate && matchType
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shifts</h1>
          <p className="text-gray-500 text-sm mt-1">{shifts.length} shifts in last 30 days</p>
        </div>
        {isManager && (
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setShowWeekly(true)} className="btn-secondary flex items-center gap-2">
              🔄 Generate Weekly
            </button>
            <button onClick={() => { setForm(emptyForm); setError(''); setShowModal(true) }} className="btn-primary flex items-center gap-2">
              + Add Shift
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap gap-3">
        <select className="input w-44" value={filterEmp} onChange={e => setFilterEmp(e.target.value)}>
          <option value="">All Employees</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
        <input type="date" className="input w-44" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        <select className="input w-36" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="ALL">All Types</option>
          {SHIFT_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        {isManager && (
          <button onClick={handleConflictCheck} className="btn-secondary flex items-center gap-2">
            ⚠️ Check Conflict
          </button>
        )}
        {conflict && (
          <div className={`px-3 py-2 rounded-lg text-sm font-medium ${conflict.includes('No conflict') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {conflict}
          </div>
        )}
      </div>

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
                  {['Employee','Date','Type','Start','End','Status','Notes','Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400">No shifts found</td></tr>
                ) : filtered.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.employeeName}</td>
                    <td className="px-4 py-3 text-gray-600">{s.shiftDate}</td>
                    <td className="px-4 py-3"><span className={shiftBadge(s.shiftType)}>{s.shiftType}</span></td>
                    <td className="px-4 py-3 text-gray-600">{s.startTime}</td>
                    <td className="px-4 py-3 text-gray-600">{s.endTime}</td>
                    <td className="px-4 py-3">
                      {isManager ? (
                        <select
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          value={s.status}
                          onChange={e => handleStatusChange(s.id, e.target.value)}
                        >
                          {SHIFT_STATUSES.map(st => <option key={st}>{st}</option>)}
                        </select>
                      ) : (
                        <span className={statusBadge(s.status)}>{s.status}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-[150px] truncate">{s.notes || '—'}</td>
                    <td className="px-4 py-3">
                      {isManager && (
                        <button onClick={() => handleDelete(s.id)} className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Shift Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Add Shift</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>}
            <div className="space-y-3">
              <div>
                <label className="label">Employee</label>
                <select className="input" value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})}>
                  <option value="">Select employee</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Shift Date</label>
                <input type="date" className="input" value={form.shiftDate} onChange={e => setForm({...form, shiftDate: e.target.value})} />
              </div>
              <div>
                <label className="label">Shift Type</label>
                <select className="input" value={form.shiftType} onChange={e => handleTypeChange(e.target.value)}>
                  {SHIFT_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Start Time</label>
                  <input type="time" className="input" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <input className="input" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Any notes..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
                {saving ? 'Creating...' : 'Create Shift'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Weekly Modal */}
      {showWeekly && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Generate Weekly Shifts</h2>
              <button onClick={() => setShowWeekly(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Auto-generates Mon–Fri shifts using MORNING→AFTERNOON→NIGHT rotation.</p>
            <div className="space-y-3">
              <div>
                <label className="label">Employee</label>
                <select className="input" value={weeklyEmpId} onChange={e => setWeeklyEmpId(e.target.value)}>
                  <option value="">Select employee</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Week Start Date (Monday)</label>
                <input type="date" className="input" value={weeklyStart} onChange={e => setWeeklyStart(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowWeekly(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleGenerateWeekly} className="btn-primary flex-1">Generate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
