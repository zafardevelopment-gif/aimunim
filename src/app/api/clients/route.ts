import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      business_name, owner_name, city, state, business_type,
      gst_number, subscription_plan, trial_days,
      channel_type, channel_id,
    } = body

    const days = trial_days || (subscription_plan === 'free' ? 30 : 30)
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + days)
    const planExpiry = expiryDate.toISOString().split('T')[0] // DATE format

    // 1. Create client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .insert({
        business_name,
        owner_name,
        city,
        state: state || 'Rajasthan',
        business_type,
        gst_number: gst_number || null,
        subscription_plan: subscription_plan || 'free',
        plan_expiry_date: planExpiry,
        active_status: 'Active',
      })
      .select()
      .single()

    if (clientError) throw clientError

    // 2. Create channel if channel_id provided
    if (channel_id) {
      const { error: channelError } = await supabase
        .from('client_channels')
        .insert({
          client_id: client.client_id,
          channel_type: channel_type || 'whatsapp',
          channel_id: channel_id,
          is_active: true,
          is_authorized: true,
          channel_active: true,
        })

      if (channelError) {
        console.error('Channel insert error:', channelError.message)
        // Don't fail the whole request if channel insert fails
      }
    }

    return NextResponse.json(client)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
