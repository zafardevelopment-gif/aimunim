import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import SubscriptionsClient from './SubscriptionsClient'

export const dynamic = 'force-dynamic'

async function getSubscriptions() {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('client_id, business_name, subscription_plan, plan_expiry_date, active_status, created_at')
      .order('plan_expiry_date', { ascending: true })

    if (error) throw error

    // Get channels
    const { data: channels } = await supabase
      .from('client_channels')
      .select('client_id, channel_type, channel_id')
      .eq('is_active', true)

    const channelMap: Record<string, any> = {}
    channels?.forEach(ch => { channelMap[ch.client_id] = ch })

    return (data || []).map(c => {
      const now = new Date()
      const end = c.plan_expiry_date ? new Date(c.plan_expiry_date) : null
      const daysRemaining = end ? Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null

      let status = 'active'
      if (c.active_status === 'Inactive') status = 'inactive'
      else if (daysRemaining !== null && daysRemaining < 0) status = 'expired'
      else if (daysRemaining !== null && daysRemaining <= 7) status = 'expiring'

      return { ...c, daysRemaining, status, channel: channelMap[c.client_id] || null }
    })
  } catch (err: any) {
    console.error('Error:', err.message)
    return []
  }
}

export default async function SubscriptionsPage() {
  const subs = await getSubscriptions()

  const stats = {
    pro: subs.filter(s => s.subscription_plan?.toLowerCase() === 'pro').length,
    basic: subs.filter(s => s.subscription_plan?.toLowerCase() === 'basic').length,
    free: subs.filter(s => s.subscription_plan?.toLowerCase() === 'free').length,
    expiring: subs.filter(s => s.status === 'expiring').length,
  }

  return (
    <>
      <Header title="Subscriptions" subtitle="Phase 1 — Plans, expiry & feature flags" />
      <main className="main-content page-enter">
        <SubscriptionsClient subs={subs} stats={stats} />
      </main>
    </>
  )
}
