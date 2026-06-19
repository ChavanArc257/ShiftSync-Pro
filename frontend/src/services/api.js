import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('shiftsync_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────────
export const authApi = {
  login: (username, password) => {
    const params = new URLSearchParams()
    params.append('username', username)
    params.append('password', password)
    return axios.post('/api/auth/login', params, {
      withCredentials: true,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
  },
  logout: () => axios.post('/api/auth/logout', {}, { withCredentials: true }),
  me:     () => api.get('/employees/me'),
}

// ── Employees ─────────────────────────────────────────────────────
export const employeeApi = {
  getAll:    ()       => api.get('/employees'),
  getById:   (id)     => api.get(`/employees/${id}`),
  create:    (data)   => api.post('/employees', data),
  update:    (id, data) => api.put(`/employees/${id}`, data),
  delete:    (id)     => api.delete(`/employees/${id}`),
}

// ── Shifts ────────────────────────────────────────────────────────
export const shiftApi = {
  getAll:           ()              => api.get('/shifts'),
  getById:          (id)            => api.get(`/shifts/${id}`),
  getByEmployee:    (empId)         => api.get(`/shifts/employee/${empId}`),
  getByDate:        (date)          => api.get(`/shifts/date/${date}`),
  getByRange:       (from, to)      => api.get(`/shifts/range?from=${from}&to=${to}`),
  create:           (data)          => api.post('/shifts', data),
  generateWeekly:   (empId, date)   => api.post(`/shifts/generate-weekly?employeeId=${empId}&startDate=${date}`),
  checkConflict:    (empId)         => api.get(`/shifts/conflict-check/${empId}`),
  updateStatus:     (id, status)    => api.patch(`/shifts/${id}/status?status=${status}`),
  delete:           (id)            => api.delete(`/shifts/${id}`),
}

// ── Leaves ────────────────────────────────────────────────────────
export const leaveApi = {
  getAll:           ()        => api.get('/leaves'),
  getPending:       ()        => api.get('/leaves/pending'),
  getByEmployee:    (empId)   => api.get(`/leaves/employee/${empId}`),
  apply:            (data)    => api.post('/leaves/apply', data),
  decide:           (id, data) => api.put(`/leaves/${id}/decision`, data),
  processNext:      (data)    => api.post('/leaves/process-next', data),
  getQueueSize:     ()        => api.get('/leaves/queue-size'),
}

// ── Attendance ────────────────────────────────────────────────────
export const attendanceApi = {
  checkIn:          (data)          => api.post('/attendance/checkin', data),
  checkOut:         (data)          => api.post('/attendance/checkout', data),
  getByEmployee:    (empId)         => api.get(`/attendance/employee/${empId}`),
  getByRange:       (from, to)      => api.get(`/attendance/range?from=${from}&to=${to}`),
  getMonthlyReport: (empId, y, m)   => api.get(`/attendance/report/monthly?employeeId=${empId}&year=${y}&month=${m}`),
}

export default api
