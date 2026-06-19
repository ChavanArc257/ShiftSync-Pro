import React from 'react'

const map = {
  ADMIN:     'badge-admin',
  MANAGER:   'badge-manager',
  EMPLOYEE:  'badge-employee',
  MORNING:   'badge-morning',
  AFTERNOON: 'badge-afternoon',
  NIGHT:     'badge-night',
  PENDING:   'badge-pending',
  APPROVED:  'badge-approved',
  REJECTED:  'badge-rejected',
  PRESENT:   'badge-present',
  ABSENT:    'badge-absent',
  HALF_DAY:  'badge-half_day',
  ON_LEAVE:  'badge-on_leave',
  SCHEDULED: 'bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full',
  COMPLETED: 'bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full',
  CANCELLED: 'bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full',
}

export default function Badge({ value }) {
  const cls = map[value] || 'bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-0.5 rounded-full'
  return <span className={cls}>{value}</span>
}
