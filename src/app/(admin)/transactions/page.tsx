import { supabase } from '@/lib/supabase'
import Header from '@/components/Header'
import TransactionsClient from './TransactionsClient'

export const dynamic = 'force-dynamic'

async function getTransactions() {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw error
    return data || []
  } catch (err: any) {
    console.error('Error:', err.message)
    return []
  }
}

export default async function TransactionsPage() {
  const txns = await getTransactions()

  return (
    <>
      <Header title="Transactions" subtitle="Phase 1 — Read-only transaction monitoring" />
      <main className="main-content page-enter">
        <TransactionsClient transactions={txns} />
      </main>
    </>
  )
}
