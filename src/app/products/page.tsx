'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Product {
  id: string
  name: string
  sku: string | null
  price: number
  type: string
  unit: string
  stock: number
  category: string
}

const emptyForm = {
  name: '',
  sku: '',
  category: 'GENERAL',
  type: 'UNIT',
  unit: 'pz',
  price: '',
  stock: '',
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState<any>({ ...emptyForm })
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  async function load() {
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      setProducts(data.products || [])
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        sku: form.sku || undefined,
        price: parseFloat(form.price),
        type: form.type,
        unit: form.unit,
        stock: parseFloat(form.stock),
        category: form.category,
      }),
    })
    if (res.ok) {
      setForm({ ...emptyForm })
      setShowForm(false)
      load()
    } else {
      alert('Error al guardar')
    }
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 pb-24">
      <div className="bg-white px-4 py-3 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <button onClick={() => router.push('/dashboard')} className="text-xl p-1 -ml-1 text-gray-600 active:bg-gray-100 rounded-lg">←</button>
        <h1 className="text-lg font-bold text-gray-900">Productos</h1>
        <button
          onClick={() => setShowForm(true)}
          className="text-sm font-bold text-brand-600 bg-brand-50 px-3 py-1.5 rounded-xl active:bg-brand-100 transition"
        >
          + Nuevo
        </button>
      </div>

      <main className="p-4 space-y-3">
        {showForm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <form onSubmit={handleSubmit} className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-sm shadow-2xl max-h-[90dvh] overflow-y-auto">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6" />
              <h2 className="text-xl font-extrabold text-gray-900 mb-5">Nuevo producto</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Nombre</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                    Codigo de barras <span className="text-gray-400 font-normal normal-case">(opcional)</span>
                  </label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="Escanea o escribe el SKU"
                    className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Categoria</label>
                  <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Tipo</label>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, unit: e.target.value === 'WEIGHT' ? 'kg' : 'pz' })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none">
                      <option value="UNIT">Pieza</option>
                      <option value="WEIGHT">Peso</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Unidad</label>
                    <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Precio</label>
                    <input required type="number" inputMode="decimal" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">Stock</label>
                    <input required type="number" inputMode="decimal" step="0.01" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-semibold focus:ring-2 focus:ring-brand-500 outline-none" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-2xl border-2 border-gray-200 py-3.5 text-sm font-bold text-gray-700 active:bg-gray-100">Cancelar</button>
                <button type="submit" className="flex-1 rounded-2xl bg-brand-600 py-3.5 text-sm font-extrabold text-white shadow-lg active:bg-brand-700">Guardar</button>
              </div>
            </form>
          </div>
        )}

        {loading && <p className="text-center py-10 text-gray-500 text-sm">Cargando productos...</p>}

        {!loading && products.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between active:scale-[0.98] transition-transform">
            <div>
              <p className="text-sm font-bold text-gray-900">{p.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">{p.category}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${p.type === 'WEIGHT' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                  {p.type === 'WEIGHT' ? 'por peso' : 'por pieza'}
                </span>
              </div>
              {p.sku && (
                <p className="text-[10px] text-gray-400 mt-1 font-mono">SKU: {p.sku}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-brand-700">${p.price}</p>
              <p className={`text-xs font-bold ${p.stock <= 5 ? 'text-red-600' : 'text-gray-500'}`}>
                {p.stock} {p.unit} en stock
              </p>
            </div>
          </div>
        ))}

        {!loading && products.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm font-medium">Sin productos aun. Agrega uno nuevo.</div>
        )}
      </main>
    </div>
  )
}