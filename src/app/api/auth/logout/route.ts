import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST() {
  (await cookies()).delete('token')
  return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'))
}
