import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import ClientsClient from './ClientsClient'

export const dynamic = 'force-dynamic'

async function getClients() {
  try {
    const { data: clients, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    // Get channels for each client
    const { data: channels } = await supabase
      .from('client_channels')
      .select('client_id, channel_type, channel_id, is_active')
      .eq('is_active', true)

    // Get transaction counts
    const { data: txnCounts } = await supabase
      .from('transactions')
      .select('client_id')

    const txnCountMap: Record<string, number> = {}
    txnCounts?.forEach(t => {
      txnCountMap[t.client_id] = (txnCountMap[t.client_id] || 0) + 1
    })

    const channelMap: Record<string, any> = {}
    channels?.forEach(ch => {
      channelMap[ch.client_id] = ch
    })

    return (clients || []).map(c => ({
      ...c,
      channel: channelMap[c.client_id] || null,
      txn_count: txnCountMap[c.client_id] || 0,
    }))
  } catch (err: any) {
    console.error('Error fetching clients:', err.message)
    return []
  }
}

function getClientStatus(c: any) {
  if (c.active_status === 'Inactive') return 'inactive'
  if (!c.plan_expiry_date) return 'active'
  const expiry = new Date(c.plan_expiry_date)
  const now = new Date()
  const daysLeft = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (daysLeft < 0) return 'expired'
  if (daysLeft <= 7) return 'expiring'
  if (c.subscription_plan === 'free') return 'trial'
  return 'active'
}

export default async function ClientsPage() {
  const clients = await getClients()

  const stats = {
    total: clients.length,
    active: clients.filter(c => getClientStatus(c) === 'active').length,
    trial: clients.filter(c => getClientStatus(c) === 'trial').length,
    expired: clients.filter(c => ['expired', 'inactive'].includes(getClientStatus(c))).length,
    expiring: clients.filter(c => getClientStatus(c) === 'expiring').length,
  }

  // Pass computed status to each client
  const clientsWithStatus = clients.map(c => ({ ...c, _status: getClientStatus(c) }))

  return (
    <>
      <Header title="Client Management" subtitle="Phase 1 — Manage all registered clients" />
      <main className="main-content page-enter">
        <ClientsClient clients={clientsWithStatus} stats={stats} />
      </main>
    </>
  )
}
