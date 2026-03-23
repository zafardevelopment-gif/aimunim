import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import UnmatchedClient from './UnmatchedClient'

export const dynamic = 'force-dynamic'

async function getUnmatched() {
  try {
    const { data, error } = await supabase
      .from('unmatched_items')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    return data || []
  } catch (err: any) {
    console.error('Error fetching unmatched:', err.message)
    return []
  }
}

async function getInventoryItems() {
  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('item_name, client_id')
      .eq('is_deleted', false)
      .limit(500)
    if (error) throw error
    return data || []
  } catch {
    return []
  }
}

export default async function UnmatchedPage() {
  const [items, inventoryItems] = await Promise.all([getUnmatched(), getInventoryItems()])

  const stats = {
    total: items.length,
    unresolved: items.filter(i => !i.resolved).length,
    resolved: items.filter(i => i.resolved).length,
  }

  const uniqueItems = [...new Set(inventoryItems.map(i => i.item_name))].sort()

  return (
    <>
      <Header title="Unmatched Items" subtitle="Phase 1 — Resolve unrecognized inventory items" />
      <main className="main-content page-enter">
        <UnmatchedClient items={items} stats={stats} inventoryItems={uniqueItems} />
      </main>
    </>
  )
}
