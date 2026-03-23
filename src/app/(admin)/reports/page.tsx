import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'

export const dynamic = 'force-dynamic'

async function getReports() {
  try {
    const today = new Date().toISOString().split('T')[0]

    // Get all active clients
    const { data: clients } = await supabase
      .from('clients')
      .select('client_id, business_name')
      .eq('active_status', 'Active')

    if (!clients?.length) return []

    // Get today's transactions
    const { data: txns } = await supabase
      .from('transactions')
      .select('client_id, type, total_amount, payment_status')
      .gte('created_at', today)

    // Get today's expenses
    const { data: expenses } = await supabase
      .from('expenses')
      .select('client_id, amount')
      .gte('created_at', today)

    // Build per-client report
    return clients.map(c => {
      const clientTxns = txns?.filter(t => t.client_id === c.client_id) || []
      const clientExpenses = expenses?.filter(e => e.client_id === c.client_id) || []

      const sales = clientTxns.filter(t => t.type === 'sale').reduce((s, t) => s + (t.total_amount || 0), 0)
      const purchases = clientTxns.filter(t => t.type === 'purchase').reduce((s, t) => s + (t.total_amount || 0), 0)
      const expenseTotal = clientExpenses.reduce((s, e) => s + (e.amount || 0), 0)
      const udhar = clientTxns.filter(t => t.payment_status === 'udhar' || t.payment_status === 'pending').reduce((s, t) => s + (t.total_amount || 0), 0)
      const profit = sales - purchases - expenseTotal

      return {
        ...c,
        sales,
        purchases,
        expenses: expenseTotal,
        profit,
        udhar,
        txnCount: clientTxns.length,
      }
    }).sort((a, b) => b.sales - a.sales)
  } catch (err: any) {
    console.error('Error:', err.message)
    return []
  }
}

export default async function ReportsPage() {
  const reports = await getReports()

  const totalSales = reports.reduce((s, r) => s + r.sales, 0)
  const totalPurchases = reports.reduce((s, r) => s + r.purchases, 0)
  const activeCount = reports.filter(r => r.txnCount > 0).length

  return (
    <>
      <Header title="Daily Reports" subtitle="Phase 1 — Today's business summary per client" />
      <main className="main-content page-enter">
        <div className="stats-grid">
          <div className="stat-card green"><div className="stat-icon">💰</div><div className="stat-value">₹{totalSales.toLocaleString('en-IN')}</div><div className="stat-label">Total Sales Today</div></div>
          <div className="stat-card blue"><div className="stat-icon">🛒</div><div className="stat-value">₹{totalPurchases.toLocaleString('en-IN')}</div><div className="stat-label">Total Purchases Today</div></div>
          <div className="stat-card purple"><div className="stat-icon">📊</div><div className="stat-value">{activeCount}</div><div className="stat-label">Clients Active Today</div></div>
          <div className="stat-card yellow"><div className="stat-icon">📋</div><div className="stat-value">{reports.length}</div><div className="stat-label">Total Clients</div></div>
        </div>

        <div className="data-panel">
          <div className="panel-header">
            <div className="panel-title">Today&apos;s Business Summary</div>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Client</th><th>Sales</th><th>Purchases</th><th>Expenses</th><th>Net Profit</th><th>Udhar Pending</th><th>Transactions</th></tr></thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr><td colSpan={7} className="empty-state">No data for today</td></tr>
                ) : (
                  reports.map(r => (
                    <tr key={r.client_id}>
                      <td style={{ fontWeight: 600 }}>{r.business_name}</td>
                      <td className="font-mono text-accent">₹{r.sales.toLocaleString('en-IN')}</td>
                      <td className="font-mono">₹{r.purchases.toLocaleString('en-IN')}</td>
                      <td className="font-mono text-danger">₹{r.expenses.toLocaleString('en-IN')}</td>
                      <td className="font-mono" style={{ color: r.profit >= 0 ? 'var(--accent)' : 'var(--danger)' }}>₹{r.profit.toLocaleString('en-IN')}</td>
                      <td className="font-mono text-warning">₹{r.udhar.toLocaleString('en-IN')}</td>
                      <td className="font-mono">{r.txnCount}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  )
}
