'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

export default function SubscriptionsClient({ subs, stats }: { subs: any[]; stats: any }) {
  const [filter, setFilter] = useState('all')
  const { showToast } = useToast()

  const filtered = subs.filter(s => {
    if (filter === 'expiring') return s.status === 'expiring'
    if (filter === 'expired') return s.status === 'expired' || s.status === 'inactive'
    if (filter === 'active') return s.status === 'active'
    return true
  })

  const handleExtend = async (clientId: string, days: number) => {
    try {
      const client = subs.find(s => s.client_id === clientId)
      const currentEnd = client?.plan_expiry_date ? new Date(client.plan_expiry_date) : new Date()
      const base = currentEnd > new Date() ? currentEnd : new Date()
      base.setDate(base.getDate() + days)
      const newExpiry = base.toISOString().split('T')[0]

      const res = await fetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_expiry_date: newExpiry, active_status: 'Active' }),
      })
      if (res.ok) {
        showToast(`Subscription extended by ${days} days`)
        window.location.reload()
      }
    } catch {
      showToast('Error extending', 'danger')
    }
  }

  const handleChangePlan = async (clientId: string, plan: string) => {
    try {
      const res = await fetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription_plan: plan }),
      })
      if (res.ok) {
        showToast(`Plan changed to ${plan}`)
        window.location.reload()
      }
    } catch {
      showToast('Error changing plan', 'danger')
    }
  }

  const handleToggleStatus = async (clientId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active'
    try {
      const res = await fetch(`/api/clients/${clientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active_status: newStatus }),
      })
      if (res.ok) {
        showToast(`Client ${newStatus === 'Active' ? 'activated' : 'deactivated'}`)
        window.location.reload()
      }
    } catch {
      showToast('Error', 'danger')
    }
  }

  const rowStyle = (s: any) => {
    if (s.status === 'expired' || s.status === 'inactive') return { background: 'rgba(255,77,106,0.05)' }
    if (s.status === 'expiring') return { background: 'rgba(255,179,71,0.05)' }
    return {}
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card purple"><div className="stat-icon">👑</div><div className="stat-value">{stats.pro}</div><div className="stat-label">Pro Plans</div></div>
        <div className="stat-card blue"><div className="stat-icon">📦</div><div className="stat-value">{stats.basic}</div><div className="stat-label">Basic Plans</div></div>
        <div className="stat-card yellow"><div className="stat-icon">🎁</div><div className="stat-value">{stats.free}</div><div className="stat-label">Free/Trial</div></div>
        <div className="stat-card red"><div className="stat-icon">⏰</div><div className="stat-value">{stats.expiring}</div><div className="stat-label">Expiring in 7 Days</div></div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Subscription Management</div>
        </div>
        <div className="filter-tabs">
          {['all', 'active', 'expiring', 'expired'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Client</th><th>Phone</th><th>Plan</th><th>Created</th><th>Expiry Date</th><th>Days Left</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="empty-state">No subscriptions found</td></tr>
              ) : (
                filtered.map(s => (
                  <tr key={s.client_id} style={rowStyle(s)}>
                    <td style={{ fontWeight: 600 }}>{s.business_name}</td>
                    <td className="font-mono">{s.channel?.channel_id || '—'}</td>
                    <td>
                      <select className="form-select" style={{ width: '110px', padding: '4px 8px', fontSize: '11px' }}
                        value={s.subscription_plan || 'free'}
                        onChange={e => handleChangePlan(s.client_id, e.target.value)}>
                        <option value="free">Free</option>
                        <option value="basic">Basic</option>
                        <option value="pro">Pro</option>
                      </select>
                    </td>
                    <td className="font-mono">{s.created_at ? new Date(s.created_at).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="font-mono">{s.plan_expiry_date ? new Date(s.plan_expiry_date).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="font-mono" style={{
                      color: s.daysRemaining !== null && s.daysRemaining < 0 ? 'var(--danger)' :
                             s.daysRemaining !== null && s.daysRemaining <= 7 ? 'var(--warning)' : 'var(--accent)'
                    }}>
                      {s.daysRemaining !== null ? `${s.daysRemaining}d` : '—'}
                    </td>
                    <td><span className={`badge badge-${s.status === 'active' ? 'active' : s.status === 'expiring' ? 'trial' : 'expired'}`}>{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        <button className="btn btn-sm" onClick={() => handleExtend(s.client_id, 7)}>+7d</button>
                        <button className="btn btn-sm" onClick={() => handleExtend(s.client_id, 30)}>+30d</button>
                        <button className="btn btn-sm" onClick={() => handleExtend(s.client_id, 90)}>+90d</button>
                        <button className="btn btn-sm" onClick={() => handleToggleStatus(s.client_id, s.active_status)}>
                          {s.active_status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
