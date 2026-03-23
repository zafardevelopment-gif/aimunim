import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import DashboardClient from './DashboardClient'

export const dynamic = 'force-dynamic'

async function getDashboardData() {
  const results = {
    totalClients: 0,
    allClients: 0,
    activeToday: 0,
    unresolvedErrors: 0,
    errorsToday: 0,
    recentTransactions: [] as any[],
    planCounts: {} as Record<string, number>,
    unmatchedCount: 0,
    errorBreakdown: {} as Record<string, number>,
    txnByDay: {} as Record<string, number>,
  }

  try {
    // Total active clients
    const { count: totalClients } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })
      .eq('active_status', 'Active')

    results.totalClients = totalClients || 0

    // All clients count
    const { count: allClients } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true })

    results.allClients = allClients || 0

    // Active today (had transactions today)
    const today = new Date().toISOString().split('T')[0]
    const { data: activeTodayData } = await supabase
      .from('transactions')
      .select('client_id')
      .gte('created_at', today)

    const uniqueActiveToday = new Set(activeTodayData?.map(t => t.client_id) || [])
    results.activeToday = uniqueActiveToday.size

    // Unresolved errors
    const { count: unresolvedErrors } = await supabase
      .from('error_log')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false)

    results.unresolvedErrors = unresolvedErrors || 0

    // Errors today
    const { count: errorsToday } = await supabase
      .from('error_log')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today)

    results.errorsToday = errorsToday || 0

    // Recent transactions
    const { data: recentTxns } = await supabase
      .from('transactions')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(10)

    results.recentTransactions = recentTxns || []

    // Subscription breakdown
    const { data: subData } = await supabase
      .from('clients')
      .select('subscription_plan')
      .eq('active_status', 'Active')

    const planCounts: Record<string, number> = {}
    subData?.forEach(c => {
      const plan = c.subscription_plan || 'unknown'
      planCounts[plan] = (planCounts[plan] || 0) + 1
    })
    results.planCounts = planCounts

    // Unmatched items count
    const { count: unmatchedCount } = await supabase
      .from('unmatched_items')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false)

    results.unmatchedCount = unmatchedCount || 0

    // Error breakdown by error_code
    const { data: errorBreakdown } = await supabase
      .from('error_log')
      .select('error_code')
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())

    const errorCounts: Record<string, number> = {}
    errorBreakdown?.forEach(e => {
      const code = e.error_code || 'UNKNOWN'
      errorCounts[code] = (errorCounts[code] || 0) + 1
    })
    results.errorBreakdown = errorCounts

    // Transaction counts by day (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data: txnByDay } = await supabase
      .from('transactions')
      .select('created_at')
      .gte('created_at', sevenDaysAgo)

    const dayCounts: Record<string, number> = {}
    txnByDay?.forEach(t => {
      const day = new Date(t.created_at).toLocaleDateString('en-US', { weekday: 'short' })
      dayCounts[day] = (dayCounts[day] || 0) + 1
    })
    results.txnByDay = dayCounts

  } catch (err: any) {
    console.error('Dashboard query error:', err.message)
  }

  return results
}

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <>
      <Header title="Dashboard" subtitle="Real-time overview of AI Munim platform" />
      <main className="main-content page-enter">
        <DashboardClient data={data} />
      </main>
    </>
  )
}
