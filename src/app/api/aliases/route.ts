import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { alias, canonical, language } = await req.json()

    const { data, error } = await supabase
      .from('item_aliases')
      .insert({
        alias: alias.toLowerCase(),
        canonical,
        client_id: null,
        language: language || 'hi',
        confidence: 1.0,
        source: 'admin',
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(data)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
