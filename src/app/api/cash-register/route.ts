import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()
    const todayStr = new Date().toISOString().split('T')[0]
    const register = await prisma.cashRegister.findFirst({
      where: { storeId: session.storeId, date: todayStr },
    })
    return NextResponse.json({ register })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const todayStr = new Date().toISOString().split('T')[0]

    if (body.initialAmount !== undefined) {
      // Apertura
      const exists = await prisma.cashRegister.findFirst({
        where: { storeId: session.storeId, date: todayStr }
      })
      if (exists) return NextResponse.json({ error: 'La caja ya fue abierta hoy' }, { status: 400 })

      const created = await prisma.cashRegister.create({
        data: {
          date: todayStr,
          initialAmount: body.initialAmount,
          storeId: session.storeId,
        }
      })
      return NextResponse.json({ register: created })
    }

    if (body.actualAmount !== undefined) {
      // Cierre
      const reg = await prisma.cashRegister.findFirst({
        where: { storeId: session.storeId, date: todayStr }
      })
      if (!reg) return NextResponse.json({ error: 'No hay caja abierta hoy' }, { status: 400 })
      if (reg.closedAt) return NextResponse.json({ error: 'La caja ya está cerrada' }, { status: 400 })

      const expected = reg.initialAmount + (reg.totalCashSales || 0)
      const difference = body.actualAmount - expected

      const updated = await prisma.cashRegister.update({
        where: { id: reg.id },
        data: {
          actualAmount: body.actualAmount,
          difference,
          closedAt: new Date(),
          expectedAmount: expected,
        }
      })
      return NextResponse.json({ register: updated })
    }

    return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
