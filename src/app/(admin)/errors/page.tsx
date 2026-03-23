import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import ErrorsClient from './ErrorsClient'

export const dynamic = 'force-dynamic'

async function getErrors() {
  try {
    const { data, error } = await supabase
      .from('error_log')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    return data || []
  } catch (err: any) {
    console.error('Error fetching errors:', err.message)
    return []
  }
}

export default async function ErrorsPage() {
  const errors = await getErrors()

  const stats = {
    total: errors.length,
    open: errors.filter(e => !e.resolved).length,
    resolved: errors.filter(e => e.resolved).length,
  }

  // Group by error_code
  const codeCounts: Record<string, number> = {}
  errors.filter(e => !e.resolved).forEach(e => {
    const code = e.error_code || 'UNKNOWN'
    codeCounts[code] = (codeCounts[code] || 0) + 1
  })

  return (
    <>
      <Header title="Error Logs" subtitle="Phase 1 — AI/DB/Payment error tracking" />
      <main className="main-content page-enter">
        <ErrorsClient errors={errors} stats={stats} codeCounts={codeCounts} />
      </main>
    </>
  )
}
