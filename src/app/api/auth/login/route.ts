import { NextRequest, NextResponse } from 'next/server'

const ADMIN_USER = 'aimunim'
const ADMIN_PASS = 'aimunimadmin@123'

export async function POST(req: NextRequest) {
  const { username, password } = await req.json()

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const response = NextResponse.json({ success: true })
    response.cookies.set('admin_session', 'authenticated', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })
    return response
  }

  return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
}
