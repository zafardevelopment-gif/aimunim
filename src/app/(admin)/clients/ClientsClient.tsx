'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

interface ClientsClientProps {
  clients: any[]
  stats: { total: number; active: number; trial: number; expired: number; expiring: number }
}

export default function ClientsClient({ clients, stats }: ClientsClientProps) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const { showToast } = useToast()

  const filtered = clients.filter(c => {
    if (filter === 'active' && c._status !== 'active') return false
    if (filter === 'trial' && c._status !== 'trial') return false
    if (filter === 'expired' && !['expired', 'inactive'].includes(c._status)) return false
    if (filter === 'expiring' && c._status !== 'expiring') return false
    if (search) {
      const s = search.toLowerCase()
      return (
        c.business_name?.toLowerCase().includes(s) ||
        c.owner_name?.toLowerCase().includes(s) ||
        c.channel?.channel_id?.includes(s) ||
        c.city?.toLowerCase().includes(s)
      )
    }
    return true
  })

  const handleAddClient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const phone = (form.get('phone') as string || '').replace(/[\s+\-]/g, '')
    const channelId = phone.startsWith('91') ? phone : `91${phone}`

    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_name: form.get('business_name'),
          owner_name: form.get('owner_name'),
          city: form.get('city'),
          state: form.get('state') || 'Rajasthan',
          business_type: form.get('business_type'),
          gst_number: form.get('gst_number') || null,
          subscription_plan: form.get('subscription_plan'),
          trial_days: parseInt(form.get('trial_days') as string) || 30,
          channel_type: form.get('channel_type') || 'whatsapp',
          channel_id: channelId,
        }),
      })
      if (res.ok) {
        showToast('Client added successfully')
        setShowModal(false)
        window.location.reload()
      } else {
        const err = await res.json()
        showToast(err.error || 'Failed to add client', 'danger')
      }
    } catch {
      showToast('Error adding client', 'danger')
    }
  }

  const handleToggleStatus = async (c: any) => {
    const newStatus = c.active_status === 'Active' ? 'Inactive' : 'Active'
    if (!confirm(`${newStatus === 'Inactive' ? 'Deactivate' : 'Activate'} ${c.business_name}?`)) return
    try {
      const res = await fetch(`/api/clients/${c.client_id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active_status: newStatus }),
      })
      if (res.ok) {
        showToast(`Client ${newStatus === 'Active' ? 'activated' : 'deactivated'}`)
        window.location.reload()
      }
    } catch {
      showToast('Error updating client', 'danger')
    }
  }

  const badgeClass = (plan: string) => {
    switch (plan?.toLowerCase()) {
      case 'pro': return 'badge-pro'
      case 'basic': return 'badge-basic'
      default: return 'badge-trial'
    }
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case 'active': return { cls: 'badge-active', dot: 'dot-green', label: 'Active' }
      case 'trial': return { cls: 'badge-trial', dot: 'dot-yellow', label: 'Trial' }
      case 'expiring': return { cls: 'badge-pending', dot: 'dot-yellow', label: 'Expiring' }
      case 'expired': return { cls: 'badge-expired', dot: 'dot-red', label: 'Expired' }
      case 'inactive': return { cls: 'badge-expired', dot: 'dot-red', label: 'Inactive' }
      default: return { cls: 'badge-medium', dot: 'dot-yellow', label: status }
    }
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card green"><div className="stat-icon">👥</div><div className="stat-value">{stats.total}</div><div className="stat-label">Total Clients</div></div>
        <div className="stat-card blue"><div className="stat-icon">✓</div><div className="stat-value">{stats.active}</div><div className="stat-label">Active</div></div>
        <div className="stat-card yellow"><div className="stat-icon">⏳</div><div className="stat-value">{stats.trial}</div><div className="stat-label">Free/Trial</div></div>
        <div className="stat-card red"><div className="stat-icon">🚫</div><div className="stat-value">{stats.expired}</div><div className="stat-label">Expired/Inactive</div></div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Client Management</div>
          <div className="panel-actions">
            <input
              type="text"
              className="form-input"
              placeholder="Search clients..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '200px', padding: '5px 12px', fontSize: '12px' }}
            />
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add Client</button>
          </div>
        </div>
        <div className="filter-tabs">
          <button className={`filter-tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All ({stats.total})</button>
          <button className={`filter-tab ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Active ({stats.active})</button>
          <button className={`filter-tab ${filter === 'trial' ? 'active' : ''}`} onClick={() => setFilter('trial')}>Free ({stats.trial})</button>
          <button className={`filter-tab ${filter === 'expiring' ? 'active' : ''}`} onClick={() => setFilter('expiring')}>Expiring ({stats.expiring})</button>
          <button className={`filter-tab ${filter === 'expired' ? 'active' : ''}`} onClick={() => setFilter('expired')}>Expired ({stats.expired})</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Owner</th>
                <th>City</th>
                <th>Type</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Channel</th>
                <th>Transactions</th>
                <th>Plan Expiry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="empty-state">No clients found</td></tr>
              ) : (
                filtered.map(c => {
                  const sb = statusBadge(c._status)
                  return (
                    <tr key={c.client_id}>
                      <td style={{ fontWeight: 600 }}>{c.business_name}</td>
                      <td>{c.owner_name || '—'}</td>
                      <td>{c.city || '—'}</td>
                      <td>{c.business_type || '—'}</td>
                      <td><span className={`badge ${badgeClass(c.subscription_plan)}`}>{c.subscription_plan || '—'}</span></td>
                      <td><span className={`badge ${sb.cls}`}><span className={`dot ${sb.dot}`}></span> {sb.label}</span></td>
                      <td className="font-mono">{c.channel?.channel_id || '—'}</td>
                      <td className="font-mono">{c.txn_count}</td>
                      <td className="font-mono">{c.plan_expiry_date ? new Date(c.plan_expiry_date).toLocaleDateString('en-IN') : '—'}</td>
                      <td>
                        <button className="btn btn-sm" onClick={() => handleToggleStatus(c)}>
                          {c.active_status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Client Modal */}
      <div className={`modal-overlay ${showModal ? 'show' : ''}`} onClick={e => { if (e.target === e.currentTarget) setShowModal(false) }}>
        <div className="modal">
          <div className="modal-head">
            <h3>Add New Client</h3>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
          </div>
          <form onSubmit={handleAddClient}>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Business Name *</label>
                <input name="business_name" className="form-input" placeholder="e.g. Sharma Kirana Store" required />
              </div>
              <div className="form-group">
                <label className="form-label">Owner Name *</label>
                <input name="owner_name" className="form-input" placeholder="e.g. Ramesh Sharma" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input name="city" className="form-input" placeholder="e.g. Jodhpur" required />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input name="state" className="form-input" placeholder="e.g. Rajasthan" defaultValue="Rajasthan" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Business Type</label>
                <select name="business_type" className="form-select">
                  <option value="Kirana Store">Kirana Store</option>
                  <option value="General Store">General Store</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Medical">Medical</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Cloth">Cloth</option>
                  <option value="Mobile">Mobile</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Phone / WhatsApp *</label>
                  <input name="phone" className="form-input" placeholder="+91 98765 43210" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Channel Type</label>
                  <select name="channel_type" className="form-select">
                    <option value="whatsapp">WhatsApp</option>
                    <option value="telegram">Telegram</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">GST Number</label>
                <input name="gst_number" className="form-input" placeholder="e.g. 08AABCS1234A1ZX (optional)" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Subscription Plan</label>
                  <select name="subscription_plan" className="form-select">
                    <option value="free">Free (Trial)</option>
                    <option value="basic">Basic — ₹499/mo</option>
                    <option value="pro">Pro — ₹999/mo</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Trial Duration (days)</label>
                  <input name="trial_days" className="form-input" type="number" defaultValue={30} min={1} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Client</button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
