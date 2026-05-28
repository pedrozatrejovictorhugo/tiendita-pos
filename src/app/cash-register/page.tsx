'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Register {
  id: string
  date: string
  initialAmount: number
  totalSales: number
  totalCashSales: number
  totalCardSales: number
  expectedAmount: number
  actualAmount: number | null
  difference: number | null
  closedAt: string | null
}

export default function CashRegisterPage() {
  const [register, setRegister] = useState<Register | null>(null)
  const [initialAmount, setInitialAmount] = useState('')
  const [actualAmount, setActualAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function load() {
    const res = await fetch('/api/cash-register')
    const data = await res.json()
    setRegister(data.register || null)
  }

  useEffect(() => { load() }, [])

  async function openRegister() {
    setLoading(true)
    const res = await fetch('/api/cash-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ initialAmount: parseFloat(initialAmount || '0') }),
    })
    setLoading(false)
    if (res.ok) {
      setInitialAmount('')
      load()
    } else {
      const data = await res.json().catch(() => ({}))
      alert(data.error || 'Error al abrir caja. Quizás ya está abierta.')
    }
  }

  async function closeRegister() {
    setLoading(true)
    const res = await fetch('/api/cash-register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actualAmount: parseFloat(actualAmount || '0') }),
    })
    setLoading(false)
    if (res.ok) {
      setActualAmount('')
      load()
    } else {
      const data = await res.json().catch(() => ({}))
      alert(data.error || 'Error al cerrar caja')
    }
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 pb-6">
      <div className="bg-white px-4 py-3 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <button onClick={() => router.push('/dashboard')} className="text-xl p-1 -ml-1 text-gray-600 active:bg-gray-100 rounded-lg">←</button>
        <h1 className="text-lg font-bold text-gray-900">Corte de Caja</h1>
        <span></span>
      </div>

      <main className="p-4 space-y-4 max-w-lg mx-auto">
        {!register && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 text-center space-y-5">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-3xl mb-1">🔒</div>
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">Caja cerrada</h2>
              <p className="text-sm text-gray-500 mt-1">Abre la caja para empezar a vender hoy.</p>
            </div>
            <div className="space-y-3">
              <label className="block text-left text-xs font-bold text-gray-700 uppercase">Monto inicial en caja</label>
              <input
                type="number"
                inputMode="decimal"
                value={initialAmount}
                onChange={(e) => setInitialAmount(e.target.value)}
                placeholder="Ej. 500.00"
                className="w-full rounded-2xl bg-gray-100 border-0 px-4 py-4 text-xl font-extrabold text-gray-900 focus:ring-2 focus:ring-brand-500 outline-none transition placeholder:text-gray-400 placeholder:font-medium text-center"
              />
              <button
                onClick={openRegister}
                disabled={loading}
                className="w-full rounded-2xl bg-emerald-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-200 active:scale-[0.98] transition-transform disabled:opacity-50"
              >
                {loading ? 'Abriendo...' : 'ABRIR CAJA ✅'}
              </button>
            </div>
          </div>
        )}

        {register && (
          <div className="space-y-4">
            <div className={`rounded-3xl p-5 text-center shadow-sm border ${register.closedAt ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
              <p className="text-xs font-bold uppercase tracking-wider mb-1">{register.closedAt ? 'Caja cerrada' : 'Caja abierta'}</p>
              <p className="text-3xl font-extrabold text-gray-900">${register.totalSales.toFixed(2)}</p>
              <p className="text-sm text-gray-600 font-medium mt-1">ventas registradas hoy</p>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Resumen</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-bold text-gray-500 uppercase">Inicial</p>
                  <p className="text-lg font-extrabold text-gray-900">${register.initialAmount.toFixed(2)}</p>
                </div>
                <div className="bg-gray-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-bold text-gray-500 uppercase">En efectivo</p>
                  <p className="text-lg font-extrabold text-gray-900">${register.totalCashSales.toFixed(2)}</p>
                </div>
                <div className="bg-brand-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-bold text-brand-600 uppercase">Total ventas</p>
                  <p className="text-lg font-extrabold text-brand-700">${register.totalSales.toFixed(2)}</p>
                </div>
                <div className="bg-emerald-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase">Esperado</p>
                  <p className="text-lg font-extrabold text-emerald-700">${(register.initialAmount + register.totalCashSales).toFixed(2)}</p>
                </div>
              </div>
            </div>

            {register.closedAt && register.actualAmount !== null && (
              <div className={`rounded-3xl p-5 text-center shadow-sm border ${(register.difference || 0) === 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                <p className="text-xs font-bold uppercase tracking-wider mb-2">Arqueo final</p>
                <div className="flex items-center justify-center gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">Real</p>
                    <p className="text-xl font-extrabold">${register.actualAmount.toFixed(2)}</p>
                  </div>
                  <div className="h-8 w-px bg-gray-300" />
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">Diferencia</p>
                    <p className={`text-xl font-extrabold ${(register.difference || 0) === 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      ${(register.difference || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!register.closedAt && (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-5 space-y-4">
                <label className="block text-xs font-bold text-gray-700 uppercase">Conteo físico (arqueo)</label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={actualAmount}
                  onChange={(e) => setActualAmount(e.target.value)}
                  placeholder="¿Cuánto hay en caja?"
                  className="w-full rounded-2xl bg-gray-100 border-0 px-4 py-4 text-xl font-extrabold text-gray-900 focus:ring-2 focus:ring-brand-500 outline-none transition placeholder:text-gray-400 placeholder:font-medium text-center"
                />
                <button
                  onClick={closeRegister}
                  disabled={loading}
                  className="w-full rounded-2xl bg-brand-600 py-4 text-base font-extrabold text-white shadow-lg shadow-brand-200 active:scale-[0.98] transition-transform disabled:opacity-50"
                >
                  {loading ? 'Cerrando...' : 'CERRAR CAJA 🔒'}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
