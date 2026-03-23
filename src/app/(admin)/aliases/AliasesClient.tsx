'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

export default function AliasesClient({ aliases }: { aliases: any[] }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const { showToast } = useToast()

  const filtered = aliases.filter(a => {
    if (filter === 'global' && a.client_id) return false
    if (filter === 'client' && !a.client_id) return false
    if (search) {
      const s = search.toLowerCase()
      return a.alias?.toLowerCase().includes(s) || a.canonical?.toLowerCase().includes(s)
    }
    return true
  })

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      const res = await fetch('/api/aliases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alias: form.get('alias'),
          canonical: form.get('canonical'),
          language: form.get('language') || 'hi',
        }),
      })
      if (res.ok) {
        showToast('Alias created')
        setShowModal(false)
        window.location.reload()
      } else {
        showToast('Failed to create alias', 'danger')
      }
    } catch {
      showToast('Error', 'danger')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this alias?')) return
    try {
      const res = await fetch(`/api/aliases/${id}`, { method: 'DELETE' })
      if (res.ok) {
        showToast('Alias deleted')
        window.location.reload()
      }
    } catch {
      showToast('Error deleting', 'danger')
    }
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card blue"><div className="stat-icon">🔗</div><div className="stat-value">{aliases.length}</div><div className="stat-label">Total Aliases</div></div>
        <div className="stat-card green"><div className="stat-icon">🌐</div><div className="stat-value">{aliases.filter(a => !a.client_id).length}</div><div className="stat-label">Global</div></div>
        <div className="stat-card purple"><div className="stat-icon">👤</div><div className="stat-value">{aliases.filter(a => a.client_id).length}</div><div className="stat-label">Client-Specific</div></div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Alias Management</div>
          <div className="panel-actions">
            <input className="form-input" placeholder="Search aliases..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '200px', padding: '5px 12px', fontSize: '12px' }} />
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add Alias</button>
          </div>
        </div>
        <div className="filter-tabs">
          {['all', 'global', 'client'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Alias</th><th>Canonical</th><th>Scope</th><th>Language</th><th>Confidence</th><th>Source</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="empty-state">No aliases found</td></tr>
              ) : (
                filtered.map((a: any) => (
                  <tr key={a.id}>
                    <td className="font-mono">{a.alias}</td>
                    <td className="text-accent font-mono">{a.canonical}</td>
                    <td>{a.client_id ? a.clients?.business_name || 'Client' : <span className="badge badge-active">Global</span>}</td>
                    <td>{a.language || '—'}</td>
                    <td className="font-mono">{a.confidence ? `${(a.confidence * 100).toFixed(0)}%` : '—'}</td>
                    <td>{a.source || '—'}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>Delete</button></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`modal-overlay ${showModal ? 'show' : ''}`} onClick={e => { if (e.target === e.currentTarget) setShowModal(false) }}>
        <div className="modal">
          <div className="modal-head"><h3>Add New Alias</h3><button className="modal-close" onClick={() => setShowModal(false)}>×</button></div>
          <form onSubmit={handleAdd}>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Alias (what user types)</label><input name="alias" className="form-input" placeholder="e.g. cheeni" required /></div>
              <div className="form-group"><label className="form-label">Canonical (maps to)</label><input name="canonical" className="form-input" placeholder="e.g. Sugar" required /></div>
              <div className="form-group"><label className="form-label">Language</label>
                <select name="language" className="form-select"><option value="hi">Hindi</option><option value="en">English</option><option value="ur">Urdu</option></select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Alias</button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
