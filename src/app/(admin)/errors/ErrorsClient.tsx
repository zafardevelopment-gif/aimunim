'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

interface ErrorsClientProps {
  errors: any[]
  stats: { total: number; open: number; resolved: number }
  codeCounts: Record<string, number>
}

export default function ErrorsClient({ errors, stats, codeCounts }: ErrorsClientProps) {
  const [filter, setFilter] = useState('all')
  const [detailError, setDetailError] = useState<any>(null)
  const [resolveNote, setResolveNote] = useState('')
  const { showToast } = useToast()

  const filtered = errors.filter(e => {
    if (filter === 'open') return !e.resolved
    if (filter === 'resolved') return e.resolved
    if (filter === 'error' || filter === 'warning' || filter === 'info') return e.severity === filter && !e.resolved
    return true
  })

  const handleResolve = async (id: string, note?: string) => {
    try {
      const res = await fetch(`/api/errors/${id}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolution_note: note || '' }),
      })
      if (res.ok) {
        showToast('Error marked as resolved')
        setDetailError(null)
        setResolveNote('')
        window.location.reload()
      } else {
        showToast('Failed to resolve error', 'danger')
      }
    } catch {
      showToast('Error resolving', 'danger')
    }
  }

  const severityBadge = (sev: string) => {
    switch (sev) {
      case 'error': return 'badge-critical'
      case 'warning': return 'badge-high'
      case 'info': return 'badge-medium'
      default: return 'badge-medium'
    }
  }

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card red"><div className="stat-icon">🔴</div><div className="stat-value">{stats.open}</div><div className="stat-label">Open Errors</div></div>
        <div className="stat-card green"><div className="stat-icon">✓</div><div className="stat-value">{stats.resolved}</div><div className="stat-label">Resolved</div></div>
        {Object.entries(codeCounts).slice(0, 3).map(([code, count]) => (
          <div key={code} className="stat-card yellow"><div className="stat-icon">⚡</div><div className="stat-value">{count}</div><div className="stat-label">{code}</div></div>
        ))}
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Error Log System</div>
          <div className="panel-actions">
            <button className="btn btn-sm">Export CSV</button>
          </div>
        </div>
        <div className="filter-tabs">
          {['all', 'open', 'resolved', 'error', 'warning', 'info'].map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Error Code</th>
                <th>Severity</th>
                <th>Client</th>
                <th>Workflow</th>
                <th>Message</th>
                <th>User Message</th>
                <th>Timestamp</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="empty-state">No errors found</td></tr>
              ) : (
                filtered.map((e: any) => (
                  <tr key={e.id}>
                    <td><span className={`badge ${severityBadge(e.severity)}`}>{e.error_code || '—'}</span></td>
                    <td><span className={`badge ${severityBadge(e.severity)}`}>{e.severity || 'unknown'}</span></td>
                    <td>{e.clients?.business_name || '—'}</td>
                    <td className="font-mono">{e.workflow || '—'}</td>
                    <td className="truncate">{e.error_message || '—'}</td>
                    <td className="truncate">{e.user_message || '—'}</td>
                    <td className="font-mono">{new Date(e.created_at).toLocaleString('en-IN')}</td>
                    <td><span className={`badge badge-${e.resolved ? 'resolved' : 'open'}`}>{e.resolved ? 'Resolved' : 'Open'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn btn-sm" onClick={() => setDetailError(e)}>Detail</button>
                        {!e.resolved && (
                          <button className="btn btn-sm btn-primary" onClick={() => handleResolve(e.id)}>Resolve</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <div className={`modal-overlay ${detailError ? 'show' : ''}`} onClick={e => { if (e.target === e.currentTarget) setDetailError(null) }}>
        {detailError && (
          <div className="modal">
            <div className="modal-head">
              <h3>Error Detail — {detailError.error_code}</h3>
              <button className="modal-close" onClick={() => setDetailError(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Error Code</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{detailError.error_code || '—'}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Severity</label>
                <div><span className={`badge ${severityBadge(detailError.severity)}`}>{detailError.severity}</span></div>
              </div>
              <div className="form-group">
                <label className="form-label">Error Message</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)', whiteSpace: 'pre-wrap' }}>{detailError.error_message || '—'}</div>
              </div>
              <div className="form-group">
                <label className="form-label">User Message</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)', whiteSpace: 'pre-wrap' }}>{detailError.user_message || '—'}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Workflow / Node</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{detailError.workflow || '—'} → {detailError.node_name || '—'}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Error Details (JSON)</label>
                <pre style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: '8px', fontSize: '11px', fontFamily: "'Space Mono', monospace", color: 'var(--text-secondary)', overflow: 'auto', maxHeight: '200px' }}>
                  {JSON.stringify(detailError.error_details, null, 2) || 'null'}
                </pre>
              </div>
              <div className="form-group">
                <label className="form-label">AI Output (JSON)</label>
                <pre style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: '8px', fontSize: '11px', fontFamily: "'Space Mono', monospace", color: 'var(--text-secondary)', overflow: 'auto', maxHeight: '200px' }}>
                  {JSON.stringify(detailError.ai_output, null, 2) || 'null'}
                </pre>
              </div>
              <div className="form-group">
                <label className="form-label">Timestamp</label>
                <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{new Date(detailError.created_at).toLocaleString('en-IN')}</div>
              </div>
              {detailError.resolved && detailError.resolution_note && (
                <div className="form-group">
                  <label className="form-label">Resolution Note</label>
                  <div className="form-input" style={{ background: 'var(--bg-primary)' }}>{detailError.resolution_note}</div>
                </div>
              )}
              {!detailError.resolved && (
                <div className="form-group">
                  <label className="form-label">Resolution Note</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    placeholder="Add a note about how this was resolved..."
                    value={resolveNote}
                    onChange={e => setResolveNote(e.target.value)}
                    style={{ resize: 'vertical' }}
                  />
                </div>
              )}
            </div>
            {!detailError.resolved && (
              <div className="modal-footer">
                <button className="btn" onClick={() => setDetailError(null)}>Close</button>
                <button className="btn btn-primary" onClick={() => handleResolve(detailError.id, resolveNote)}>Mark Resolved</button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
