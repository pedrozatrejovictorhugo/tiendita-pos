# Tiendita POS — MVP SaaS (Mobile-First)

Punto de venta web para **tienditas de abarrotes y pollerías**. Diseñado 100% para celular: botones enormes, navegación tipo app, escáner de códigos de barras con cámara, venta por peso/kg y corte de caja.

---

## ⚡ Deploy en 10 minutos → URL real y permanente

**Este proyecto está listo para producción.** Ve a [`DEPLOY.md`](./DEPLOY.md) para la guía completa paso a paso con Supabase + Vercel (ambos gratuitos).

Resumen ultra-rápido:
```bash
# 1. Crear proyecto en Supabase → copiar DATABASE_URL y DIRECT_URL
# 2. npm i -g vercel
# 3. vercel --prod
# 4. Agregar variables de entorno en Vercel dashboard (DATABASE_URL, DIRECT_URL, JWT_SECRET)
# 5. Listo. URL publica tipo https://tiendita-pos-xxxx.vercel.app
```

**Credenciales para crear tu primera tienda:**
- Cualquier correo y contraseña al registrarte (cada registro crea su propia tienda = SaaS multi-tenant)

---

## 🛠 Stack

- **Next.js 14** (App Router, Serverless)
- **Prisma + PostgreSQL** (via Supabase)
- **Tailwind CSS** (mobile-first)
- **html5-qrcode** (escaneo de barras desde cámara)
- **JWT + bcryptjs** (auth sin dependencias pesadas)

---

## 🗂 Estructura

```
src/
  app/
    login, register          → Auth
    dashboard                → Resumen del día + bottom nav
    pos                      → Punto de venta táctil + escáner + peso
    products                 → Inventario con SKU
    sales                    → Historial del día
    cash-register            → Apertura/cierre
    api/                     → REST (auth, productos, ventas, caja, barcode)
  components/
    BarcodeScanner.tsx       → Cámara para códigos de barras
    BottomNav.tsx            → Navegación tipo app nativa
  lib/
    auth.ts, prisma.ts
prisma/
  schema.prisma              → PostgreSQL (Store, User, Product, Sale, CashRegister)
scripts/
  generate-jwt.js            → Genera JWT_SECRET seguro
DEPLOY.md                   → Guía completa de deploy en producción
```

---

## 🚀 Características

| Feature | Detalle |
|---|---|
| **Multi-tenant** | Cada registro crea una tienda aislada |
| **Escaneo de barras** | Botón "📷" abre cámara trasera, detecta EAN/UPC y agrega al carrito |
| **Venta por peso** | Bottom-sheet para ingresar kg (pollería) |
| **Corte de caja** | Apertura con monto inicial, cierre con arqueo y diferencia automática |
| **Stock bajo** | Alertas en dashboard |
| **Offline-ready** | PWA-ready, fácil agregar service worker |

---

## 🧪 Pruebas locales (sin deploy)

```bash
npm install
# Necesitas PostgreSQL local o Docker, o conectarte a Supabase desde local
# Ver DEPLOY.md seccion "1.3" para crear .env con Supabase
npx prisma migrate deploy
npm run dev
```

---

## 📈 Roadmap

1. ✅ MVP funcional + escáner de barras
2. ✅ Deploy en Vercel + Supabase (esta rama)
3. ⏳ PWA (instalar como app en móvil)
4. ⏳ Stripe Checkout (cobrar suscripción por tienda)
5. ⏳ Impresora térmica (ESC/POS)
6. ⏳ CFDI 4.0 (México)

---

Hecho con ❤️ para las tienditas de barrio.
