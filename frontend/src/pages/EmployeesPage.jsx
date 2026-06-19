import React, { useEffect, useState } from 'react'
import { employeeApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

const ROLES = ['ADMIN','MANAGER','EMPLOYEE']
const DEPTS = ['Engineering','Operations','Management','HR','Finance','Sales']
const empty = { name:'', email:'', password:'', phone:'', department:'', role:'EMPLOYEE' }

export default function EmployeesPage() {
  const { isAdmin } = useAuth()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm]           = useState(empty)
  const [search, setSearch]       = useState('')
  const [filterRole, setFilterRole] = useState('ALL')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  useEffect(() => { fetchEmployees() }, [])

  const fetchEmployees = async () => {
    setLoading(true)
    try {
      const res = await employeeApi.getAll()
      setEmployees(res.data)
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }

  const openAdd = () => { setForm(empty); setEditTarget(null); setError(''); setShowModal(true) }
  const openEdit = (emp) => {
    setForm({ name: emp.name, email: emp.email, password:'', phone: emp.phone||'', department: emp.department||'', role: emp.role })
    setEditTarget(emp)
    setError('')
    setShowModal(true)
  }

  const handleSave = async () => {
    setSaving(true); setError('')
    try {
      if (editTarget) {
        await employeeApi.update(editTarget.id, { name: form.name, phone: form.phone, department: form.department, role: form.role })
      } else {
        await employeeApi.create(form)
      }
      setShowModal(false)
      fetchEmployees()
    } catch(e) {
      setError(e.response?.data?.message || 'Something went wrong')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return
    try { await employeeApi.delete(id); fetchEmployees() }
    catch(e) { alert(e.response?.data?.message || 'Delete failed') }
  }

  const roleBadge = (r) => ({ ADMIN:'badge-admin', MANAGER:'badge-manager', EMPLOYEE:'badge-employee' }[r] || 'badge-employee')

  const filtered = employees.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase())
    const matchRole   = filterRole === 'ALL' || e.role === filterRole
    return matchSearch && matchRole
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-gray-500 text-sm mt-1">{employees.length} total employees</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary flex items-center gap-2">
            <span>+</span> Add Employee
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card flex flex-col sm:flex-row gap-3">
        <input
          className="input flex-1"
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input w-full sm:w-44" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
          <option value="ALL">All Roles</option>
          {ROLES.map(r => <option key={r}>{r}</option>)}
        </select>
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
                  {['#','Name','Email','Phone','Department','Role','Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400">No employees found</td></tr>
                ) : filtered.map((emp, i) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-400">{i+1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold text-xs">
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{emp.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{emp.email}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.phone || '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{emp.department || '—'}</td>
                    <td className="px-4 py-3"><span className={roleBadge(emp.role)}>{emp.role}</span></td>
                    <td className="px-4 py-3">
                      {isAdmin && (
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(emp)} className="text-xs text-indigo-600 hover:underline font-medium">Edit</button>
                          <button onClick={() => handleDelete(emp.id)} className="text-xs text-red-500 hover:underline font-medium">Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold">{editTarget ? 'Edit Employee' : 'Add Employee'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">{error}</div>}

            <div className="space-y-3">
              <div>
                <label className="label">Full Name</label>
                <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="John Doe" />
              </div>
              {!editTarget && <>
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="john@company.com" />
                </div>
                <div>
                  <label className="label">Password</label>
                  <input className="input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" />
                </div>
              </>}
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="9876543210" />
              </div>
              <div>
                <label className="label">Department</label>
                <select className="input" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                  <option value="">Select department</option>
                  {DEPTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Role</label>
                <select className="input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 disabled:opacity-60">
                {saving ? 'Saving...' : editTarget ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
