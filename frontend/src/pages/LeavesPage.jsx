import React, { useEffect, useState } from 'react'
import { leaveApi, employeeApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

const LEAVE_TYPES = ['SICK','CASUAL','PAID','UNPAID']
const emptyForm   = { employeeId:'', fromDate:'', toDate:'', leaveType:'CASUAL', reason:'' }

export default function LeavesPage() {
  const { user, isManager } = useAuth()
  const [leaves, setLeaves]       = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm]           = useState(emptyForm)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [queueSize, setQueueSize] = useState(0)
  const [decideModal, setDecideModal] = useState(null)
  const [decideForm, setDecideForm]   = useState({ status:'APPROVED', managerComment:'' })

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [l, e, q] = await Promise.allSettled([
        isManager ? leaveApi.getAll() : leaveApi.getByEmployee(user?.id),
        employeeApi.getAll(),
        leaveApi.getQueueSize(),
      ])
      if (l.status === 'fulfilled') setLeaves(l.value.data)
      if (e.status === 'fulfilled') setEmployees(e.value.data)
      if (q.status === 'fulfilled') {
        const match = q.value.data.match(/\d+/)
        setQueueSize(match ? parseInt(match[0]) : 0)
      }
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleApply = async () => {
    setSaving(true); setError('')
    try {
      const payload = { ...form, employeeId: form.employeeId || user?.id }
      await leaveApi.apply(payload)
      setShowModal(false)
      setForm(emptyForm)
      fetchAll()
    } catch(e) {
      setError(e.response?.data?.message || 'Failed to apply leave')
    } finally { setSaving(false) }
  }

  const handleDecide = async () => {
    try {
      await leaveApi.decide(decideModal.id, decideForm)
      setDecideModal(null)
      fetchAll()
    } catch(e) { alert('Decision failed') }
  }

  const statusBadge = (s) => ({ PENDING:'badge-pending', APPROVED:'badge-approved', REJECTED:'badge-rejected' }[s] || '')
  const typeBadge   = (t) => ({ SICK:'badge-rejected', CASUAL:'badge-manager', PAID:'badge-approved', UNPAID:'badge-employee' }[t] || '')

  const filtered = leaves.filter(l => filterStatus === 'ALL' || l.status === filterStatus)

  const days = (from, to) => {
    const d = Math.ceil((new Date(to) - new Date(from)) / (1000*60*60*24)) + 1
    return `${d} day${d !== 1 ? 's' : ''}`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          <p className="text-gray-500 text-sm mt-1">{leaves.length} total requests</p>
        </div>
        <div className="flex items-center gap-3">
          {isManager && queueSize > 0 && (
            <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full">
              {queueSize} in queue
            </span>
          )}
          <button onClick={() => { setForm(emptyForm); setError(''); setShowModal(true) }} className="btn-primary flex items-center gap-2">
            + Apply Leave
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="card flex gap-3 flex-wrap">
        {['ALL','PENDING','APPROVED','REJECTED'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s}
          </button>
        ))}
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
                  {['Employee','Leave Type','From','To','Duration','Reason','Status','Comment','Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-12 text-gray-400">No leave requests found</td></tr>
                ) : filtered.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{l.employeeName}</td>
                    <td className="px-4 py-3"><span className={typeBadge(l.leaveType)}>{l.leaveType}</span></td>
                    <td className="px-4 py-3 text-gray-600">{l.fromDate}</td>
                    <td className="px-4 py-3 text-gray-600">{l.toDate}</td>
                    <td className="px-4 py-3 text-gray-600">{days(l.fromDate, l.toDate)}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[150px] truncate">{l.reason || '—'}</td>
                    <td className="px-4 py-3"><span className={statusBadge(l.status)}>{l.status}</span></td>
                    <td className="px-4 py-3 text-gray-500 max-w-[120px] truncate">{l.managerComment || '—'}</td>
                    <td className="px-4 py-3">
                      {isManager && l.status === 'PENDING' && (
                        <button
                          onClick={() => { setDecideModal(l); setDecideForm({ status:'APPROVED', managerComment:'' }) }}
                          className="text-xs text-indigo-600 hover:underline font-medium"
                        >
                          Decide
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Apply for Leave</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>}
            <div className="space-y-3">
              {isManager && (
                <div>
                  <label className="label">Employee</label>
                  <select className="input" value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})}>
                    <option value="">Select employee</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="label">Leave Type</label>
                <select className="input" value={form.leaveType} onChange={e => setForm({...form, leaveType: e.target.value})}>
                  {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">From Date</label>
                  <input type="date" className="input" value={form.fromDate} onChange={e => setForm({...form, fromDate: e.target.value})} />
                </div>
                <div>
                  <label className="label">To Date</label>
                  <input type="date" className="input" value={form.toDate} onChange={e => setForm({...form, toDate: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="label">Reason</label>
                <textarea className="input h-20 resize-none" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} placeholder="Reason for leave..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleApply} disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
                {saving ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decide Modal */}
      {decideModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">Approve / Reject</h2>
              <button onClick={() => setDecideModal(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              <span className="font-medium">{decideModal.employeeName}</span> — {decideModal.leaveType} leave from {decideModal.fromDate} to {decideModal.toDate}
            </p>
            <div className="space-y-3">
              <div>
                <label className="label">Decision</label>
                <div className="flex gap-3">
                  {['APPROVED','REJECTED'].map(s => (
                    <button
                      key={s}
                      onClick={() => setDecideForm(f => ({...f, status: s}))}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        decideForm.status === s
                          ? s === 'APPROVED' ? 'bg-green-600 text-white border-green-600' : 'bg-red-600 text-white border-red-600'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {s === 'APPROVED' ? '✅ Approve' : '❌ Reject'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Comment (optional)</label>
                <input className="input" value={decideForm.managerComment} onChange={e => setDecideForm(f => ({...f, managerComment: e.target.value}))} placeholder="Add a comment..." />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setDecideModal(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDecide} className="btn-primary flex-1">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
