import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import AliasesClient from './AliasesClient'

export const dynamic = 'force-dynamic'

async function getAliases() {
  try {
    const { data, error } = await supabase
      .from('item_aliases')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(500)

    if (error) throw error
    return data || []
  } catch (err: any) {
    console.error('Error fetching aliases:', err.message)
    return []
  }
}

export default async function AliasesPage() {
  const aliases = await getAliases()

  return (
    <>
      <Header title="Alias Management" subtitle="Phase 1 — Item alias mappings" />
      <main className="main-content page-enter">
        <AliasesClient aliases={aliases} />
      </main>
    </>
  )
}
