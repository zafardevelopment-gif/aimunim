import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { canonical, alias, client_id } = await req.json()

    // Create alias
    await supabase.from('item_aliases').upsert({
      alias: alias.toLowerCase(),
      canonical,
      client_id: client_id || null,
      language: 'hi',
      confidence: 0.9,
      source: 'admin',
    }, { onConflict: 'alias,client_id' })

    // Mark as resolved
    const { data, error } = await supabase
      .from('unmatched_items')
      .update({ resolved: true, resolved_as: canonical })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
