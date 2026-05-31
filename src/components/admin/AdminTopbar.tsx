'use client'

import { usePathname } from 'next/navigation'
import { Bell } from 'lucide-react'

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/bookings': 'Bookings',
  '/admin/customers': 'Customers',
  '/admin/revenue': 'Revenue',
  '/admin/gallery': 'Gallery',
  '/admin/pricing': 'Pricing',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Settings',
}

export function AdminTopbar() {
  const pathname = usePathname()
  const title = PAGE_TITLES[pathname] || 'Admin'
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  return (
    <div className="sticky top-0 z-40 h-16 bg-white/80 backdrop-blur-sm border-b border-gray-200 flex items-center justify-between px-8">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      <div className="flex items-center gap-4">
        <p className="text-sm text-gray-500 hidden md:block">{today}</p>
        <button className="h-10 w-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors">
          <Bell size={18} />
        </button>
      </div>
    </div>
  )
}
