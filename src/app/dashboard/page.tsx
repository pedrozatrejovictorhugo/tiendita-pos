import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { getUserWithStore } from '@/lib/auth'
import { redirect } from 'next/navigation'
import BottomNav from '@/components/BottomNav'

export default async function DashboardPage() {
  const user = await getUserWithStore()
  if (!user) return redirect('/login')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [salesToday, lowStock, totalProducts, caja] = await Promise.all([
    prisma.sale.aggregate({
      where: { storeId: user.storeId, createdAt: { gte: today } },
      _sum: { total: true },
      _count: true,
    }),
    prisma.product.findMany({
      where: { storeId: user.storeId, stock: { lte: 5 } },
      take: 5,
      orderBy: { stock: 'asc' },
    }),
    prisma.product.count({ where: { storeId: user.storeId } }),
    prisma.cashRegister.findFirst({
      where: {
        storeId: user.storeId,
        date: new Date().toISOString().split('T')[0],
      },
    }),
  ])

  const totalSales = salesToday._sum.total || 0
  const totalCount = salesToday._count || 0
  const cajaAbierta = !caja?.closedAt

  return (
    <div className="min-h-[100dvh] bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-brand-600 text-white px-5 pt-6 pb-8 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-brand-100 text-xs font-medium uppercase tracking-wider">{user.store.name}</p>
            <h1 className="text-xl font-bold">Hola, {user.name.split(' ')[0]} 👋</h1>
          </div>
          <form action="/api/auth/logout" method="post">
            <button type="submit" className="text-white/80 text-sm font-semibold bg-white/10 px-3 py-1.5 rounded-lg active:bg-white/20 transition">
              Salir
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
            <p className="text-brand-100 text-xs font-medium">Ventas hoy</p>
            <p className="text-2xl font-extrabold">{totalCount}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
            <p className="text-brand-100 text-xs font-medium">Total hoy</p>
            <p className="text-2xl font-extrabold">${totalSales.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <main className="px-4 -mt-4 space-y-5">
        {/* Botón principal */}
        <Link
          href="/pos"
          className="flex items-center justify-between bg-gray-900 text-white rounded-2xl px-6 py-5 shadow-lg shadow-gray-900/20 active:scale-[0.98] transition-transform"
        >
          <div>
            <p className="text-xs text-gray-400 font-medium">Acción rápida</p>
            <p className="text-lg font-extrabold">Nueva venta</p>
          </div>
          <span className="text-3xl">🛒</span>
        </Link>

        {/* Grid de acciones */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/products" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform flex flex-col gap-2">
            <span className="text-2xl">📦</span>
            <p className="text-sm font-bold text-gray-900">Productos</p>
            <p className="text-xs text-gray-500">{totalProducts} registrados</p>
          </Link>
          <Link href="/sales" className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform flex flex-col gap-2">
            <span className="text-2xl">📋</span>
            <p className="text-sm font-bold text-gray-900">Historial</p>
            <p className="text-xs text-gray-500">Ventas del día</p>
          </Link>
          <Link href="/cash-register" className={`rounded-2xl p-4 shadow-sm border active:scale-[0.98] transition-transform flex flex-col gap-2 ${cajaAbierta ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-gray-100'}`}>
            <span className="text-2xl">💵</span>
            <p className="text-sm font-bold text-gray-900">Corte de caja</p>
            <p className={`text-xs font-semibold ${cajaAbierta ? 'text-emerald-700' : 'text-gray-500'}`}>
              {cajaAbierta ? 'Abierta' : 'Cerrada'}
            </p>
          </Link>
        </div>

        {/* Stock bajo */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-sm text-gray-900">⚠️ Stock bajo</h2>
            <Link href="/products" className="text-xs text-brand-600 font-semibold">Ver todo</Link>
          </div>
          {lowStock.length === 0 ? (
            <div className="px-4 py-5 text-sm text-gray-500 text-center">Todo bien en el inventario ✅</div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {lowStock.map((p) => (
                <li key={p.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.category}</p>
                  </div>
                  <span className="text-sm font-extrabold text-red-600 bg-red-50 px-2 py-1 rounded-lg">
                    {p.stock} {p.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
