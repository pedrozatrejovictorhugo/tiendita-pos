'use client'

import { useEffect, useMemo, useState, lazy, Suspense } from 'react'
import { useRouter } from 'next/navigation'

const BarcodeScanner = lazy(() => import('@/components/BarcodeScanner'))

interface Product {
  id: string
  name: string
  price: number
  type: 'UNIT' | 'WEIGHT'
  unit: string
  stock: number
  category: string
}

interface CartItem {
  product: Product
  quantity: number
  priceAtSale: number
  subtotal: number
}

export default function PosPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [category, setCategory] = useState<string>('TODAS')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [amountPaid, setAmountPaid] = useState('')
  const [processing, setProcessing] = useState(false)
  const [weightModal, setWeightModal] = useState<Product | null>(null)
  const [weightValue, setWeightValue] = useState('')
  const [success, setSuccess] = useState(false)
  const [showScanner, setShowScanner] = useState(false)
  const [scanError, setScanError] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map((p) => p.category)))
    return ['TODAS', ...cats]
  }, [products])

  const filtered = useMemo(() => {
    let list = products
    if (category !== 'TODAS') list = list.filter((p) => p.category === category)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q))
    }
    return list
  }, [products, category, search])

  function addToCart(product: Product, qtyOverride?: number) {
    const qty = qtyOverride ?? 1
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id)
      if (idx >= 0) {
        const next = [...prev]
        const item = next[idx]
        const newQty = item.quantity + qty
        next[idx] = {
          ...item,
          quantity: newQty,
          subtotal: newQty * item.priceAtSale,
        }
        return next
      }
      return [...prev, { product, quantity: qty, priceAtSale: product.price, subtotal: qty * product.price }]
    })
  }

  function removeOne(productId: string) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === productId)
      if (idx < 0) return prev
      const next = [...prev]
      const item = next[idx]
      if (item.quantity > 1) {
        next[idx] = { ...item, quantity: item.quantity - 1, subtotal: (item.quantity - 1) * item.priceAtSale }
        return next
      }
      next.splice(idx, 1)
      return next
    })
  }

  function clearCart() {
    setCart([])
    setAmountPaid('')
  }

  const total = cart.reduce((sum, i) => sum + i.subtotal, 0)
  const paid = parseFloat(amountPaid || '0')
  const change = Math.max(0, paid - total)

  function handleProductClick(p: Product) {
    if (p.type === 'WEIGHT') {
      setWeightModal(p)
      setWeightValue('')
      return
    }
    addToCart(p)
  }

  function confirmWeight() {
    if (!weightModal) return
    const w = parseFloat(weightValue)
    if (!w || w <= 0) return
    addToCart(weightModal, w)
    setWeightModal(null)
  }

  async function handleBarcodeScan(code: string) {
    setShowScanner(false)
    setScanError('')
    try {
      const res = await fetch(`/api/products/barcode?code=${encodeURIComponent(code)}`)
      if (!res.ok) {
        setScanError(`Codigo "${code}" no registrado. Agregalo en Productos.`)
        return
      }
      const data = await res.json()
      const product: Product = data.product
      addToCart(product)
    } catch {
      setScanError('Error buscando el producto. Intenta de nuevo.')
    }
  }

  async function handleCheckout() {
    if (cart.length === 0) return
    if (paid < total) return
    setProcessing(true)
    try {
      const items = cart.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        priceAtSale: i.priceAtSale,
        subtotal: i.subtotal,
      }))
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, total, amountPaid: paid, change, paymentMethod: 'CASH' }),
      })
      if (!res.ok) throw new Error('Error al guardar')
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        clearCart()
      }, 2500)
    } catch (e) {
      alert('Error al registrar la venta')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-600 font-medium">Cargando productos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col">
      {showScanner && (
        <Suspense
          fallback={
            <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center text-white">
              <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3" />
              <p className="text-sm font-medium">Iniciando camara...</p>
            </div>
          }
        >
          <BarcodeScanner
            onScan={handleBarcodeScan}
            onClose={() => setShowScanner(false)}
          />
        </Suspense>
      )}

      <div className="bg-white px-4 py-3 shadow-sm z-10 flex items-center gap-2 sticky top-0">
        <button onClick={() => router.push('/dashboard')} className="text-xl p-2 -ml-2 text-gray-600 active:bg-gray-100 rounded-xl">
          ←
        </button>
        <h1 className="text-lg font-bold text-gray-900 flex-1">Vender</h1>
        <button
          onClick={() => {
            setScanError('')
            setShowScanner(true)
          }}
          className="flex items-center gap-1.5 bg-gray-900 text-white text-xs font-bold px-3 py-2.5 rounded-xl active:bg-gray-800 active:scale-95 transition-transform"
        >
          📷 <span className="hidden sm:inline">Escanear</span>
        </button>
      </div>

      {scanError && (
        <div className="bg-red-50 border-b border-red-100 px-4 py-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-red-700">{scanError}</p>
          <button onClick={() => setScanError('')} className="text-red-700 font-bold text-lg leading-none">✕</button>
        </div>
      )}

      <div className="bg-white px-4 pb-3 shadow-sm z-0 space-y-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar producto..."
          className="w-full rounded-xl bg-gray-100 border-0 px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition placeholder:text-gray-400"
        />
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold border transition active:scale-95 ${
                category === cat
                  ? 'bg-brand-600 text-white border-brand-600 shadow-md'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((p) => (
            <button
              key={p.id}
              onClick={() => handleProductClick(p)}
              className="relative flex flex-col items-start rounded-2xl bg-white border border-gray-100 p-4 shadow-sm active:scale-[0.96] active:shadow-inner transition-all text-left h-32 justify-between"
            >
              <div className="w-full">
                <p className="text-sm font-bold text-gray-900 leading-tight line-clamp-2">{p.name}</p>
                <p className="text-[11px] text-gray-500 mt-1 font-medium">{p.category}</p>
              </div>
              <div className="flex items-end justify-between w-full mt-2">
                <span className="text-brand-700 font-extrabold text-lg">${p.price}</span>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${p.type === 'WEIGHT' ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                  /{p.unit}
                </span>
              </div>
              {p.stock <= 3 && (
                <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm font-medium">
            No se encontraron productos
          </div>
        )}
      </div>

      <div className="bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
        <div className="px-4 pt-3 pb-1 max-h-48 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-2 font-medium">Toca un producto o escanea para agregar</p>
          ) : (
            <div className="space-y-2">
              {cart.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.product.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} {item.product.unit} × ${item.priceAtSale}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className="text-sm font-extrabold text-gray-900">${item.subtotal.toFixed(2)}</span>
                    <button
                      onClick={() => removeOne(item.product.id)}
                      className="h-7 w-7 rounded-full bg-white border border-gray-200 text-sm font-bold text-gray-600 active:bg-red-50 active:text-red-600 active:border-red-200 flex items-center justify-center shadow-sm"
                    >
                      −
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-4 py-3 space-y-3 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-gray-600">Total</span>
            <span className="text-2xl font-extrabold text-brand-700">${total.toFixed(2)}</span>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder="Paga con $"
              className="flex-1 rounded-xl bg-gray-100 border-0 px-4 py-3 text-lg font-bold text-gray-900 focus:ring-2 focus:ring-brand-500 outline-none transition placeholder:text-gray-400"
            />
            {paid >= total && total > 0 && (
              <div className="flex items-center justify-center rounded-xl bg-emerald-50 px-4 py-3 text-emerald-700 font-bold text-sm min-w-[5rem] text-center">
                ${change.toFixed(2)}
                <div className="text-[10px] font-medium text-emerald-600/80 block">Cambio</div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={clearCart}
              className="flex-1 rounded-xl border-2 border-gray-200 py-3.5 text-sm font-bold text-gray-600 active:bg-gray-100 active:scale-[0.98] transition-transform"
            >
              Limpiar
            </button>
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || paid < total || processing}
              className="flex-[2] rounded-xl bg-brand-600 py-3.5 text-base font-extrabold text-white shadow-lg shadow-brand-200 active:bg-brand-700 active:scale-[0.98] transition-transform disabled:opacity-50 disabled:shadow-none"
            >
              {processing ? 'Guardando...' : 'COBRAR 💵'}
            </button>
          </div>
        </div>
      </div>

      {weightModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in slide-in-from-bottom">
            <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-6" />
            <h3 className="text-xl font-extrabold text-gray-900 mb-1">{weightModal.name}</h3>
            <p className="text-sm text-gray-500 mb-5">
              Precio: <span className="font-bold text-gray-900">${weightModal.price}</span> / {weightModal.unit}
            </p>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Ingresa peso ({weightModal.unit})</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              autoFocus
              value={weightValue}
              onChange={(e) => setWeightValue(e.target.value)}
              className="w-full rounded-2xl bg-gray-100 border-0 px-4 py-4 text-2xl font-extrabold text-gray-900 focus:ring-2 focus:ring-brand-500 outline-none transition placeholder:text-gray-400 mb-5"
              placeholder="0.00"
              onKeyDown={(e) => e.key === 'Enter' && confirmWeight()}
            />
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setWeightModal(null)} className="rounded-2xl border-2 border-gray-200 py-3.5 text-sm font-bold text-gray-700 active:bg-gray-100">
                Cancelar
              </button>
              <button onClick={confirmWeight} className="rounded-2xl bg-brand-600 py-3.5 text-sm font-extrabold text-white shadow-lg active:bg-brand-700">
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 text-center shadow-2xl max-w-xs w-full animate-in zoom-in-95">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-3xl">
              ✓
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900">¡Venta lista!</h3>
            <p className="text-gray-600 mt-1 font-medium">
              Cambio: <span className="text-emerald-700 font-extrabold text-lg">${change.toFixed(2)}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}