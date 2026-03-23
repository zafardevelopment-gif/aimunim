import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import AILearningClient from './AILearningClient'

export const dynamic = 'force-dynamic'

async function getAILearningData() {
  const results = {
    aliasStats: { total: 0, global: 0, clientSpecific: 0, seeded: 0, adminCreated: 0, autoLearned: 0 },
    topUnmatched: [] as any[],
    recentAliases: [] as any[],
    unmatchedCount: 0,
  }

  try {
    // Alias stats
    const { data: aliases } = await supabase
      .from('item_aliases')
      .select('client_id, source')

    if (aliases) {
      results.aliasStats.total = aliases.length
      results.aliasStats.global = aliases.filter(a => !a.client_id).length
      results.aliasStats.clientSpecific = aliases.filter(a => a.client_id).length
      results.aliasStats.seeded = aliases.filter(a => a.source === 'seed').length
      results.aliasStats.adminCreated = aliases.filter(a => a.source === 'admin' || a.source === 'manual').length
      results.aliasStats.autoLearned = aliases.filter(a => a.source === 'auto').length
    }

    // Top unmatched items (aggregated)
    const { data: unmatched } = await supabase
      .from('unmatched_items')
      .select('ai_normalized, raw_input, suggested_match, similarity_score, occurrences, created_at')
      .eq('resolved', false)
      .order('occurrences', { ascending: false })
      .limit(20)

    results.topUnmatched = unmatched || []

    // Unresolved count
    const { count } = await supabase
      .from('unmatched_items')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false)

    results.unmatchedCount = count || 0

    // Recent aliases
    const { data: recent } = await supabase
      .from('item_aliases')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(20)

    results.recentAliases = recent || []

  } catch (err: any) {
    console.error('AI Learning data error:', err.message)
  }

  return results
}

export default async function AILearningPage() {
  const data = await getAILearningData()

  return (
    <>
      <Header title="AI Learning" subtitle="Phase 4 — Alias management, normalization testing & training" />
      <main className="main-content page-enter">
        <AILearningClient data={data} />
      </main>
    </>
  )
}
