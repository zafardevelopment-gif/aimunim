'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

interface Props {
  items: any[]
  stats: { total: number; unresolved: number; resolved: number }
  inventoryItems: string[]
}

export default function UnmatchedClient({ items, stats, inventoryItems }: Props) {
  const [filter, setFilter] = useState('unresolved')
  const [resolveItem, setResolveItem] = useState<any>(null)
  const [canonical, setCanonical] = useState('')
  const { showToast } = useToast()

  const filtered = items.filter(i => {
    if (filter === 'unresolved') return !i.resolved
    if (filter === 'resolved') return i.resolved
    return true
  })

  const handleResolve = async () => {
    if (!resolveItem || !canonical) return
    try {
      const res = await fetch(`/api/unmatched/${resolveItem.id}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canonical,
          alias: resolveItem.ai_normalized || resolveItem.raw_input,
          client_id: resolveItem.client_id,
        }),
      })
      if (res.ok) {
        showToast('Item resolved & alias created')
        setResolveItem(null)
        setCanonical('')
        window.location.reload()
      } else {
        showToast('Failed to resolve', 'danger')
      }
    } catch {
      showToast('Error resolving', 'danger')
    }
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card yellow"><div className="stat-icon">❓</div><div className="stat-value">{stats.unresolved}</div><div className="stat-label">Unresolved</div></div>
        <div className="stat-card green"><div className="stat-icon">✓</div><div className="stat-value">{stats.resolved}</div><div className="stat-label">Resolved</div></div>
        <div className="stat-card blue"><div className="stat-icon">📊</div><div className="stat-value">{stats.total}</div><div className="stat-label">Total</div></div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Unmatched Items</div>
        </div>
        <div className="filter-tabs">
          {['all', 'unresolved', 'resolved'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Raw Input</th>
                <th>AI Normalized</th>
                <th>Client</th>
                <th>Suggested Match</th>
                <th>Similarity</th>
                <th>Occurrences</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="empty-state">No items found</td></tr>
              ) : (
                filtered.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.raw_input || '—'}</td>
                    <td className="font-mono">{item.ai_normalized || '—'}</td>
                    <td>{item.clients?.business_name || '—'}</td>
                    <td className="text-accent">{item.suggested_match || '—'}</td>
                    <td className="font-mono">{item.similarity_score ? `${(item.similarity_score * 100).toFixed(0)}%` : '—'}</td>
                    <td className="font-mono">{item.occurrences || 1}</td>
                    <td><span className={`badge badge-${item.resolved ? 'resolved' : 'pending'}`}>{item.resolved ? `→ ${item.resolved_as}` : 'Pending'}</span></td>
                    <td>
                      {!item.resolved && (
                        <button className="btn btn-primary btn-sm" onClick={() => {
                          setResolveItem(item)
                          setCanonical(item.suggested_match || '')
                        }}>Resolve</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolve Modal */}
      <div className={`modal-overlay ${resolveItem ? 'show' : ''}`} onClick={e => { if (e.target === e.currentTarget) setResolveItem(null) }}>
        {resolveItem && (
          <div className="modal">
            <div className="modal-head">
              <h3>Resolve Unmatched Item</h3>
              <button className="modal-close" onClick={() => setResolveItem(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Raw Input</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{resolveItem.raw_input}</div>
              </div>
              <div className="form-group">
                <label className="form-label">AI Normalized</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{resolveItem.ai_normalized}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Map to Canonical Item</label>
                <input
                  className="form-input"
                  value={canonical}
                  onChange={e => setCanonical(e.target.value)}
                  placeholder="Type or select canonical name"
                  list="inventory-list"
                />
                <datalist id="inventory-list">
                  {inventoryItems.map(item => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setResolveItem(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleResolve} disabled={!canonical}>Create Alias & Resolve</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
