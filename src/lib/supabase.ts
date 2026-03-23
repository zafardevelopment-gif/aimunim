import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function query(table: string, options?: {
  select?: string
  filter?: Record<string, any>
  order?: { column: string; ascending?: boolean }
  limit?: number
  eq?: [string, any][]
}) {
  let q = supabase.from(table).select(options?.select || '*')

  if (options?.eq) {
    for (const [col, val] of options.eq) {
      q = q.eq(col, val)
    }
  }

  if (options?.order) {
    q = q.order(options.order.column, { ascending: options.order.ascending ?? false })
  }

  if (options?.limit) {
    q = q.limit(options.limit)
  }

  const { data, error } = await q
  if (error) throw error
  return data
}
