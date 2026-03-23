'use client'

import { useEffect, useRef } from 'react'

interface DashboardProps {
  data: {
    totalClients: number
    allClients: number
    activeToday: number
    unresolvedErrors: number
    errorsToday: number
    recentTransactions: any[]
    planCounts: Record<string, number>
    unmatchedCount: number
    errorBreakdown: Record<string, number>
    txnByDay: Record<string, number>
  }
}

export default function DashboardClient({ data }: DashboardProps) {
  const txnChartRef = useRef<HTMLCanvasElement>(null)
  const errorChartRef = useRef<HTMLCanvasElement>(null)
  const txnChartInstance = useRef<any>(null)
  const errorChartInstance = useRef<any>(null)

  useEffect(() => {
    let mounted = true

    const loadCharts = async () => {
      const ChartModule = await import('chart.js/auto')
      const Chart = ChartModule.default

      if (!mounted) return

      // Destroy existing charts before creating new ones
      if (txnChartInstance.current) {
        txnChartInstance.current.destroy()
        txnChartInstance.current = null
      }
      if (errorChartInstance.current) {
        errorChartInstance.current.destroy()
        errorChartInstance.current = null
      }

      // Transaction volume chart
      if (txnChartRef.current) {
        const existing = Chart.getChart(txnChartRef.current)
        if (existing) existing.destroy()

        const ctx = txnChartRef.current.getContext('2d')
        if (ctx) {
          const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
          txnChartInstance.current = new Chart(ctx, {
            type: 'bar',
            data: {
              labels: days,
              datasets: [{
                label: 'Transactions',
                data: days.map(d => data.txnByDay[d] || 0),
                backgroundColor: 'rgba(0,212,170,0.6)',
                borderColor: '#00d4aa',
                borderWidth: 1,
                borderRadius: 4,
              }]
            },
            options: {
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { ticks: { color: '#5a6577' }, grid: { color: 'rgba(255,255,255,0.04)' } },
                x: { ticks: { color: '#5a6577' }, grid: { display: false } },
              }
            }
          })
        }
      }

      // Error breakdown chart
      if (errorChartRef.current && Object.keys(data.errorBreakdown).length > 0) {
        const existing = Chart.getChart(errorChartRef.current)
        if (existing) existing.destroy()

        const ctx = errorChartRef.current.getContext('2d')
        if (ctx) {
          const labels = Object.keys(data.errorBreakdown)
          const values = Object.values(data.errorBreakdown)
          const colors = ['#ff4d6a', '#ffb347', '#4da6ff', '#a78bfa', '#00d4aa', '#ff6b9d']
          errorChartInstance.current = new Chart(ctx, {
            type: 'doughnut',
            data: {
              labels,
              datasets: [{
                data: values,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0,
              }]
            },
            options: {
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: '#8896ab', font: { size: 11 } }
                }
              }
            }
          })
        }
      }
    }

    loadCharts()

    return () => {
      mounted = false
      if (txnChartInstance.current) {
        txnChartInstance.current.destroy()
        txnChartInstance.current = null
      }
      if (errorChartInstance.current) {
        errorChartInstance.current.destroy()
        errorChartInstance.current = null
      }
    }
  }, [data])

  // Calculate estimated revenue — plan names: free, basic, pro
  const planPrices: Record<string, number> = { pro: 999, basic: 499, free: 0 }
  const estimatedRevenue = Object.entries(data.planCounts).reduce((sum, [plan, count]) => {
    return sum + (planPrices[plan.toLowerCase()] || 0) * count
  }, 0)

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-icon">₹</div>
          <div className="stat-value">₹{estimatedRevenue.toLocaleString('en-IN')}</div>
          <div className="stat-label">Est. Monthly Revenue</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{data.totalClients}</div>
          <div className="stat-label">Active Clients</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{data.activeToday}</div>
          <div className="stat-label">Active Today</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon">❓</div>
          <div className="stat-value">{data.unmatchedCount}</div>
          <div className="stat-label">Unmatched Items</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon">⚠</div>
          <div className="stat-value">{data.unresolvedErrors}</div>
          <div className="stat-label">Open Errors</div>
          {data.errorsToday > 0 && (
            <div className="stat-change down">↓ {data.errorsToday} new today</div>
          )}
        </div>
        <div className="stat-card green">
          <div className="stat-icon">📋</div>
          <div className="stat-value">{data.allClients}</div>
          <div className="stat-label">Total Clients (All)</div>
        </div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h3>Transaction Volume (Last 7 Days)</h3>
          <canvas ref={txnChartRef} height={200}></canvas>
        </div>
        <div className="chart-card">
          <h3>Error Breakdown (7 Days)</h3>
          {Object.keys(data.errorBreakdown).length > 0 ? (
            <canvas ref={errorChartRef} height={200}></canvas>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">✓</div>
              <p>No errors in the last 7 days</p>
            </div>
          )}
        </div>
      </div>

      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Recent Transactions</div>
          <a href="/transactions" className="btn btn-sm">View All</a>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Type</th>
                <th>Item</th>
                <th>Qty</th>
                <th>Amount</th>
                <th>Party</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentTransactions.length === 0 ? (
                <tr><td colSpan={7} className="empty-state">No transactions yet</td></tr>
              ) : (
                data.recentTransactions.map((t: any, i: number) => (
                  <tr key={i}>
                    <td>{t.clients?.business_name || 'Unknown'}</td>
                    <td>
                      <span className={`badge badge-${t.type === 'sale' ? 'active' : t.type === 'purchase' ? 'medium' : 'low'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td>{t.item_name || '—'}</td>
                    <td className="font-mono">{t.quantity || '—'}</td>
                    <td className="font-mono text-accent">₹{(t.total_amount || 0).toLocaleString('en-IN')}</td>
                    <td>{t.party_name || '—'}</td>
                    <td className="font-mono">{new Date(t.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Plan distribution */}
      <div className="data-panel">
        <div className="panel-header">
          <div className="panel-title">Subscription Distribution</div>
        </div>
        <div style={{ padding: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {Object.entries(data.planCounts).map(([plan, count]) => (
            <div key={plan} className={`stat-card ${plan === 'pro' ? 'purple' : plan === 'basic' ? 'blue' : 'yellow'}`} style={{ flex: '1', minWidth: '150px' }}>
              <div className="stat-value">{count}</div>
              <div className="stat-label">{plan.charAt(0).toUpperCase() + plan.slice(1)} Plan</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
