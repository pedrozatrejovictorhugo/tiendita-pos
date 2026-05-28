import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Limpieza para permitir re-seed en desarrollo
  await prisma.saleItem.deleteMany()
  await prisma.sale.deleteMany()
  await prisma.cashRegister.deleteMany()
  await prisma.product.deleteMany()
  await prisma.user.deleteMany()
  await prisma.store.deleteMany()

  const store = await prisma.store.create({
    data: { name: 'Mi Tiendita Demo' }
  })

  const hashed = await bcrypt.hash('demo123', 10)
  await prisma.user.create({
    data: {
      email: 'demo@tiendita.pos',
      name: 'Dueño Demo',
      password: hashed,
      role: 'OWNER',
      storeId: store.id
    }
  })

  await prisma.product.createMany({
    data: [
      // Abarrotes con SKUs de ejemplo para probar escaneo
      { name: 'Coca Cola 600ml', sku: '7501055300801', price: 18, type: 'UNIT', unit: 'pz', stock: 24, category: 'REFRESCOS', storeId: store.id },
      { name: 'Sabritas Original 45g', sku: '7500478007984', price: 15, type: 'UNIT', unit: 'pz', stock: 30, category: 'BOTANA', storeId: store.id },
      { name: 'Huevo Blanco (12 pz)', sku: '7501000123456', price: 42, type: 'UNIT', unit: 'cja', stock: 10, category: 'HUEVO', storeId: store.id },
      { name: 'Leche Lala 1L', sku: '7501020501005', price: 26, type: 'UNIT', unit: 'pz', stock: 15, category: 'LÁCTEOS', storeId: store.id },
      { name: 'Pan Bimbo Grande 680g', sku: '7501000112345', price: 48, type: 'UNIT', unit: 'pz', stock: 8, category: 'PAN', storeId: store.id },
      { name: 'Jabón Zest 150g', sku: '7501001234567', price: 14, type: 'UNIT', unit: 'pz', stock: 20, category: 'LIMPIEZA', storeId: store.id },
      { name: 'Arroz Verde Valle 1kg', sku: '7501071300123', price: 35, type: 'UNIT', unit: 'pz', stock: 12, category: 'GRANO', storeId: store.id },
      { name: 'Frijol Peruano 1kg', sku: '7501009876543', price: 38, type: 'UNIT', unit: 'pz', stock: 10, category: 'GRANO', storeId: store.id },
      { name: 'Papel Higiénico (4 rollos)', sku: '7501065900123', price: 52, type: 'UNIT', unit: 'pz', stock: 6, category: 'LIMPIEZA', storeId: store.id },
      // Pollería
      { name: 'Pollo Entero', sku: 'POLLO-ENTERO', price: 95, type: 'WEIGHT', unit: 'kg', stock: 20, category: 'POLLO', storeId: store.id },
      { name: 'Pechuga de Pollo', sku: 'POLLO-PECHUGA', price: 130, type: 'WEIGHT', unit: 'kg', stock: 15, category: 'POLLO', storeId: store.id },
      { name: 'Pierna y Muslo', sku: 'POLLO-PIERNA', price: 85, type: 'WEIGHT', unit: 'kg', stock: 18, category: 'POLLO', storeId: store.id },
      { name: 'Alitas de Pollo', sku: 'POLLO-ALITAS', price: 75, type: 'WEIGHT', unit: 'kg', stock: 10, category: 'POLLO', storeId: store.id },
      { name: 'Pollo Asado (pieza)', sku: 'POLLO-ASADO', price: 160, type: 'UNIT', unit: 'pz', stock: 8, category: 'POLLO', storeId: store.id },
    ]
  })

  const today = new Date().toISOString().split('T')[0]
  await prisma.cashRegister.create({
    data: {
      date: today,
      initialAmount: 200,
      storeId: store.id
    }
  })

  console.log('Seed completado ✅')
  console.log('Login: demo@tiendita.pos / demo123')
  console.log('Productos con SKU listos para escaneo de prueba')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
