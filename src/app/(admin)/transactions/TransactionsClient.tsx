'use client'

import { useState } from 'react'

export default function TransactionsClient({ transactions }: { transactions: any[] }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = transactions.filter(t => {
    if (filter !== 'all' && t.type !== filter) return false
    if (search) {
      const s = search.toLowerCase()
      return t.clients?.business_name?.toLowerCase().includes(s) || t.item_name?.toLowerCase().includes(s) || t.party_name?.toLowerCase().includes(s)
    }
    return true
  })

  const types = ['all', ...new Set(transactions.map(t => t.type).filter(Boolean))]

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card green"><div className="stat-icon">📊</div><div className="stat-value">{transactions.length}</div><div className="stat-label">Total Transactions</div></div>
        <div className="stat-card blue"><div className="stat-icon">💰</div>
          <div className="stat-value">₹{transactions.filter(t => t.type === 'sale').reduce((s, t) => s + (t.total_amount || 0), 0).toLocaleString('en-IN')}</div>
          <div className="stat-label">Total Sales</div>
        </div>
        <div className="stat-card yellow"><div className="stat-icon">🛒</div>
          <div className="stat-value">₹{transactions.filter(t => t.type === 'purchase').reduce((s, t) => s + (t.total_amount || 0), 0).toLocaleString('en-IN')}</div>
          <div className="stat-label">Total Purchases</div>
        </div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Transaction Feed (Read-Only)</div>
          <div className="panel-actions">
            <input className="form-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '200px', padding: '5px 12px', fontSize: '12px' }} />
          </div>
        </div>
        <div className="filter-tabs">
          {types.map(f => (
            <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Date</th><th>Client</th><th>Type</th><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th><th>Party</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} className="empty-state">No transactions found</td></tr>
              ) : (
                filtered.map((t: any, i: number) => (
                  <tr key={i}>
                    <td className="font-mono">{new Date(t.created_at).toLocaleString('en-IN')}</td>
                    <td>{t.clients?.business_name || '—'}</td>
                    <td><span className={`badge badge-${t.type === 'sale' ? 'active' : t.type === 'purchase' ? 'medium' : t.type === 'payment_in' ? 'paid' : 'low'}`}>{t.type}</span></td>
                    <td>{t.item_name || '—'}</td>
                    <td className="font-mono">{t.quantity || '—'}</td>
                    <td className="font-mono">{t.rate ? `₹${t.rate}` : '—'}</td>
                    <td className="font-mono text-accent">₹{(t.total_amount || 0).toLocaleString('en-IN')}</td>
                    <td>{t.party_name || '—'}</td>
                    <td><span className={`badge badge-${t.payment_status === 'paid' ? 'paid' : 'pending'}`}>{t.payment_status || 'cash'}</span></td>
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
