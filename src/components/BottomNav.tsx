'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/dashboard', label: 'Inicio', icon: '🏠' },
  { href: '/pos', label: 'Vender', icon: '🛒' },
  { href: '/products', label: 'Productos', icon: '📦' },
  { href: '/cash-register', label: 'Caja', icon: '💵' },
]

export default function BottomNav() {
  const pathname = usePathname()

  if (!pathname || pathname === '/login' || pathname === '/register') return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-0.5 active:scale-95 transition-transform ${
                isActive ? 'text-brand-600' : 'text-gray-500'
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span className="text-[10px] font-semibold leading-tight">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
