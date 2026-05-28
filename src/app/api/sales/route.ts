import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const sales = await prisma.sale.findMany({
      where: {
        storeId: session.storeId,
        createdAt: { gte: today }
      },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json({ sales })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const { items, total, amountPaid, change, paymentMethod = 'CASH' } = body

    const sale = await prisma.$transaction(async (tx) => {
      const created = await tx.sale.create({
        data: {
          total,
          amountPaid,
          change,
          paymentMethod,
          storeId: session.storeId,
          userId: session.userId,
          items: {
            create: items.map((it: any) => ({
              productId: it.productId,
              quantity: it.quantity,
              priceAtSale: it.priceAtSale,
              subtotal: it.subtotal,
            }))
          }
        },
        include: { items: true }
      })

      // Actualizar stock
      for (const it of items) {
        const product = await tx.product.findUnique({ where: { id: it.productId } })
        if (product) {
          await tx.product.update({
            where: { id: it.productId },
            data: { stock: Math.max(0, product.stock - it.quantity) }
          })
        }
      }

      // Actualizar caja del día
      const todayStr = new Date().toISOString().split('T')[0]
      const caja = await tx.cashRegister.findFirst({
        where: { storeId: session.storeId, date: todayStr }
      })

      if (caja) {
        await tx.cashRegister.update({
          where: { id: caja.id },
          data: {
            totalSales: { increment: total },
            totalCashSales: paymentMethod === 'CASH' ? { increment: total } : undefined,
            expectedAmount: { increment: paymentMethod === 'CASH' ? total : 0 },
          }
        })
      }

      return created
    })

    return NextResponse.json({ sale })
  } catch (e: any) {
    console.error(e)
    return NextResponse.json({ error: e.message || 'Error al registrar venta' }, { status: 400 })
  }
}
