'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface SaleItem {
  id: string
  quantity: number
  priceAtSale: number
  subtotal: number
  product: { name: string; unit: string }
}

interface Sale {
  id: string
  total: number
  amountPaid: number
  change: number
  createdAt: string
  items: SaleItem[]
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const router = useRouter()

  useEffect(() => {
    fetch('/api/sales')
      .then((r) => r.json())
      .then((data) => setSales(data.sales || []))
  }, [])

  const totalDay = sales.reduce((s, v) => s + v.total, 0)

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 pb-6">
      <div className="bg-white px-4 py-3 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <button onClick={() => router.push('/dashboard')} className="text-xl p-1 -ml-1 text-gray-600 active:bg-gray-100 rounded-lg">←</button>
        <h1 className="text-lg font-bold text-gray-900">Ventas hoy</h1>
        <span className="text-sm font-extrabold text-brand-600">${totalDay.toFixed(2)}</span>
      </div>

      <main className="p-4 space-y-3">
        {sales.length === 0 && (
          <div className="text-center py-20 text-gray-400 text-sm font-medium">No hay ventas registradas hoy</div>
        )}

        {sales.map((sale) => {
          const isOpen = expanded.has(sale.id)
          return (
            <button
              key={sale.id}
              onClick={() => toggle(sale.id)}
              className="w-full text-left bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden active:scale-[0.98] transition-transform"
            >
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-gray-400 uppercase">
                    {new Date(sale.createdAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </p>
                  <p className="text-sm font-extrabold text-gray-900 mt-0.5">Venta #{sale.id.slice(-6).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-brand-700">${sale.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 font-medium">Pago: ${sale.amountPaid.toFixed(2)}</p>
                </div>
              </div>

              {isOpen && (
                <div className="px-4 pb-4 space-y-2">
                  <div className="h-px bg-gray-100 mb-2" />
                  {sale.items.map((it) => (
                    <div key={it.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-800 font-medium">
                        {it.product.name}{' '}
                        <span className="text-gray-400 font-normal">({it.quantity} {it.product.unit})</span>
                      </span>
                      <span className="font-bold text-gray-900">${it.subtotal.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="pt-2 flex items-center justify-between text-xs font-bold text-gray-500">
                    <span>Cambio</span>
                    <span className="text-emerald-700">${sale.change.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </button>
          )
        })}
      </main>
    </div>
  )
}
