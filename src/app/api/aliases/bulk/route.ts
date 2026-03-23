import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { csv } = await req.json()
    if (!csv) return NextResponse.json({ error: 'No CSV data' }, { status: 400 })

    const lines = csv.trim().split('\n').filter((l: string) => l.trim())
    const aliases = lines.map((line: string) => {
      const parts = line.split(',').map((p: string) => p.trim())
      return {
        alias: parts[0]?.toLowerCase(),
        canonical: parts[1],
        language: parts[2] || 'hi',
        client_id: null,
        confidence: 1.0,
        source: 'admin',
      }
    }).filter((a: any) => a.alias && a.canonical)

    if (aliases.length === 0) {
      return NextResponse.json({ error: 'No valid aliases found' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('item_aliases')
      .upsert(aliases, { onConflict: 'alias,client_id' })
      .select()

    if (error) throw error
    return NextResponse.json({ inserted: data?.length || 0 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
