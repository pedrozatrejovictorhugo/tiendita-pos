import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { createToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(req: Request) {
  try {
    const { name, email, password, storeName } = await req.json()

    const exists = await prisma.user.findUnique({ where: { email } })
    if (exists) return NextResponse.json({ error: 'El correo ya está registrado' }, { status: 400 })

    const store = await prisma.store.create({
      data: { name: storeName || 'Mi Tienda' }
    })

    const hashed = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: 'OWNER',
        storeId: store.id,
      },
      include: { store: true }
    })

    const today = new Date().toISOString().split('T')[0]
    await prisma.cashRegister.create({
      data: {
        date: today,
        initialAmount: 0,
        storeId: store.id,
      }
    })

    const token = await createToken({
      userId: user.id,
      email: user.email,
      storeId: user.storeId,
      role: user.role,
    })

    ;(await cookies()).set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return NextResponse.json({ success: true, user: { name: user.name, store: user.store.name } })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Error' }, { status: 500 })
  }
}
