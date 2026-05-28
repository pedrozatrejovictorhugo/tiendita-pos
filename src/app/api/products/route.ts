import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth'

export async function GET() {
  try {
    const session = await requireAuth()
    const products = await prisma.product.findMany({
      where: { storeId: session.storeId },
      orderBy: { category: 'asc' },
    })
    return NextResponse.json({ products })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 401 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const product = await prisma.product.create({
      data: {
        name: body.name,
        sku: body.sku || null,
        price: body.price,
        type: body.type, // UNIT | WEIGHT
        unit: body.unit || 'pz',
        stock: body.stock || 0,
        category: body.category || 'GENERAL',
        storeId: session.storeId,
      }
    })
    return NextResponse.json({ product })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
