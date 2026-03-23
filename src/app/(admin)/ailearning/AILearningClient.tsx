'use client'

import { useState } from 'react'
import { useToast } from '@/components/Toast'

interface Props {
  data: {
    aliasStats: { total: number; global: number; clientSpecific: number; seeded: number; adminCreated: number; autoLearned: number }
    topUnmatched: any[]
    recentAliases: any[]
    unmatchedCount: number
  }
}

export default function AILearningClient({ data }: Props) {
  const { showToast } = useToast()

  // Normalization test
  const [testQuery, setTestQuery] = useState('')
  const [testResult, setTestResult] = useState<any>(null)
  const [testing, setTesting] = useState(false)

  // Bulk upload
  const [csvText, setCsvText] = useState('')
  const [uploading, setUploading] = useState(false)

  const handleTest = async () => {
    if (!testQuery.trim()) return
    setTesting(true)
    try {
      const res = await fetch('/api/aliases/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: testQuery.trim() }),
      })
      const result = await res.json()
      setTestResult(result)
    } catch {
      showToast('Test failed', 'danger')
    } finally {
      setTesting(false)
    }
  }

  const handleBulkUpload = async () => {
    if (!csvText.trim()) return
    setUploading(true)
    try {
      const res = await fetch('/api/aliases/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText }),
      })
      const result = await res.json()
      if (res.ok) {
        showToast(`${result.inserted} aliases uploaded successfully`)
        setCsvText('')
        window.location.reload()
      } else {
        showToast(result.error || 'Upload failed', 'danger')
      }
    } catch {
      showToast('Upload failed', 'danger')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteAlias = async (id: string) => {
    if (!confirm('Delete this alias?')) return
    try {
      const res = await fetch(`/api/aliases/${id}`, { method: 'DELETE' })
      if (res.ok) {
        showToast('Alias deleted')
        window.location.reload()
      }
    } catch {
      showToast('Error', 'danger')
    }
  }

  return (
    <>
      {/* Section 2: Alias Stats */}
      <div className="stats-grid">
        <div className="stat-card blue"><div className="stat-icon">🔗</div><div className="stat-value">{data.aliasStats.total}</div><div className="stat-label">Total Aliases</div></div>
        <div className="stat-card green"><div className="stat-icon">🌐</div><div className="stat-value">{data.aliasStats.global}</div><div className="stat-label">Global</div></div>
        <div className="stat-card purple"><div className="stat-icon">👤</div><div className="stat-value">{data.aliasStats.clientSpecific}</div><div className="stat-label">Client-Specific</div></div>
        <div className="stat-card yellow"><div className="stat-icon">🌱</div><div className="stat-value">{data.aliasStats.seeded}</div><div className="stat-label">Seeded</div></div>
        <div className="stat-card green"><div className="stat-icon">🛠</div><div className="stat-value">{data.aliasStats.adminCreated}</div><div className="stat-label">Admin Created</div></div>
        <div className="stat-card blue"><div className="stat-icon">🤖</div><div className="stat-value">{data.aliasStats.autoLearned}</div><div className="stat-label">Auto-Learned</div></div>
      </div>

      {/* Section 1: Top Unmatched Items */}
      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Top Unmatched Items ({data.unmatchedCount} unresolved)</div>
          <a href="/unmatched" className="btn btn-sm">View All</a>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Raw Input</th>
                <th>Occurrences</th>
                <th>First Seen</th>
                <th>Suggested Match</th>
                <th>Similarity</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.topUnmatched.length === 0 ? (
                <tr><td colSpan={7} className="empty-state">No unmatched items</td></tr>
              ) : (
                data.topUnmatched.map((item, i) => (
                  <tr key={i}>
                    <td className="font-mono">{item.ai_normalized || '—'}</td>
                    <td>{item.raw_input || '—'}</td>
                    <td className="font-mono text-warning">{item.occurrences || 1}</td>
                    <td className="font-mono">{item.created_at ? new Date(item.created_at).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="text-accent">{item.suggested_match || '—'}</td>
                    <td className="font-mono">{item.similarity_score ? `${(item.similarity_score * 100).toFixed(0)}%` : '—'}</td>
                    <td><a href="/unmatched" className="btn btn-primary btn-sm">Resolve</a></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="chart-grid">
        {/* Section 4: Normalization Test Tool */}
        <div className="data-panel" style={{ margin: 0 }}>
          <div className="panel-header"><div className="panel-title">Normalization Test Tool</div></div>
          <div style={{ padding: '20px' }}>
            <div className="form-group">
              <label className="form-label">Type an item name to test alias resolution</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  className="form-input"
                  placeholder="e.g. cheeni, aata, gehun"
                  value={testQuery}
                  onChange={e => setTestQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleTest()}
                />
                <button className="btn btn-primary" onClick={handleTest} disabled={testing}>
                  {testing ? 'Testing...' : 'Test'}
                </button>
              </div>
            </div>

            {testResult && (
              <div style={{ marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Alias Resolution</label>
                  {testResult.alias ? (
                    <div style={{ padding: '10px 14px', background: 'var(--accent-dim)', borderRadius: '8px', fontSize: '13px' }}>
                      <strong className="text-accent">{testQuery}</strong> → <strong>{testResult.alias.canonical}</strong>
                      <span className="text-muted" style={{ marginLeft: '8px' }}>
                        (confidence: {(testResult.alias.confidence * 100).toFixed(0)}%, source: {testResult.alias.source})
                      </span>
                    </div>
                  ) : (
                    <div style={{ padding: '10px 14px', background: 'var(--danger-dim)', borderRadius: '8px', fontSize: '13px', color: 'var(--danger)' }}>
                      No alias found for &ldquo;{testQuery}&rdquo;
                    </div>
                  )}
                </div>

                {testResult.inventory?.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Inventory Matches</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {testResult.inventory.map((item: any, i: number) => (
                        <div key={i} style={{ padding: '6px 12px', background: 'var(--bg-secondary)', borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
                          <span>{item.item_name}</span>
                          <span className="text-muted">{item.clients_using} client(s)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section 5: Bulk Alias Upload */}
        <div className="data-panel" style={{ margin: 0 }}>
          <div className="panel-header"><div className="panel-title">Bulk Alias Upload</div></div>
          <div style={{ padding: '20px' }}>
            <div className="form-group">
              <label className="form-label">Paste CSV format: alias,canonical,language</label>
              <textarea
                className="form-input"
                rows={8}
                placeholder={`aata,Atta,hi\ngehun ka atta,Atta,hi\nwheat flour,Atta,en\ncheeni,Sugar,hi\nshakkar,Sugar,hi`}
                value={csvText}
                onChange={e => setCsvText(e.target.value)}
                style={{ resize: 'vertical', fontFamily: "'Space Mono', monospace", fontSize: '12px' }}
              />
            </div>
            <button className="btn btn-primary" onClick={handleBulkUpload} disabled={uploading || !csvText.trim()}>
              {uploading ? 'Uploading...' : 'Upload Aliases'}
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Recent Aliases */}
      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Recent Aliases</div>
          <a href="/aliases" className="btn btn-sm">Manage All</a>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Alias</th>
                <th>Canonical</th>
                <th>Scope</th>
                <th>Language</th>
                <th>Confidence</th>
                <th>Source</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.recentAliases.length === 0 ? (
                <tr><td colSpan={8} className="empty-state">No aliases yet</td></tr>
              ) : (
                data.recentAliases.map((a: any) => (
                  <tr key={a.id}>
                    <td className="font-mono">{a.alias}</td>
                    <td className="text-accent font-mono">{a.canonical}</td>
                    <td>{a.client_id ? a.clients?.business_name || 'Client' : <span className="badge badge-active">Global</span>}</td>
                    <td>{a.language || '—'}</td>
                    <td className="font-mono">{a.confidence ? `${(a.confidence * 100).toFixed(0)}%` : '—'}</td>
                    <td><span className={`badge badge-${a.source === 'seed' ? 'medium' : a.source === 'admin' || a.source === 'manual' ? 'active' : 'low'}`}>{a.source || '—'}</span></td>
                    <td className="font-mono">{a.created_at ? new Date(a.created_at).toLocaleDateString('en-IN') : '—'}</td>
                    <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteAlias(a.id)}>Delete</button></td>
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
