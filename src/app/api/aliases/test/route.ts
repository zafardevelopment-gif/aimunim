import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json()
    if (!query) return NextResponse.json({ alias: null, inventory: [] })

    // 1. Check alias resolution
    const { data: aliasMatch } = await supabase
      .from('item_aliases')
      .select('canonical, confidence, source')
      .ilike('alias', query)
      .is('client_id', null)
      .order('confidence', { ascending: false })
      .limit(1)

    // 2. Check inventory matches
    const { data: inventoryMatches } = await supabase
      .from('inventory_items')
      .select('item_name, client_id')
      .ilike('item_name', `${query}%`)
      .eq('is_deleted', false)
      .limit(50)

    // Group inventory by item_name
    const itemMap: Record<string, number> = {}
    inventoryMatches?.forEach(i => {
      itemMap[i.item_name] = (itemMap[i.item_name] || 0) + 1
    })
    const inventory = Object.entries(itemMap)
      .map(([name, count]) => ({ item_name: name, clients_using: count }))
      .sort((a, b) => b.clients_using - a.clients_using)
      .slice(0, 10)

    return NextResponse.json({
      alias: aliasMatch?.[0] || null,
      inventory,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
