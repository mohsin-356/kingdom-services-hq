'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { LogoutDialog } from '@/components/site/LogoutDialog'
import { 
  LayoutDashboard, CalendarDays, Users, DollarSign, 
  Images, Tag, BarChart3, Settings, LogOut 
} from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'MAIN',
    items: [
      { icon: LayoutDashboard, label: 'Overview', href: '/admin' },
      { icon: CalendarDays, label: 'Bookings', href: '/admin/bookings' },
      { icon: Users, label: 'Customers', href: '/admin/customers' },
      { icon: DollarSign, label: 'Revenue', href: '/admin/revenue' },
    ]
  },
  {
    label: 'CONTENT',
    items: [
      { icon: Images, label: 'Gallery', href: '/admin/gallery' },
      { icon: Tag, label: 'Pricing', href: '/admin/pricing' },
      { icon: BarChart3, label: 'Analytics', href: '/admin/analytics' },
    ]
  },
  {
    label: 'SYSTEM',
    items: [
      { icon: Settings, label: 'Profile', href: '/admin/profile' },
    ]
  }
]

export function AdminSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [logoutOpen, setLogoutOpen] = useState(false)

  return (
    <div className="bg-white border-r border-gray-200 h-screen w-64 fixed left-0 top-0 flex flex-col shadow-sm">
      <div className="p-6">
        <h1 className="text-xl font-black tracking-widest text-gray-900" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>
          KINGDOM COME
        </h1>
        <p className="text-[10px] tracking-[0.3em] text-[#1E6FFF] mt-1">SERVICES · ADMIN</p>
      </div>

      <div className="h-px bg-gray-200 mx-4" />

      <nav className="flex-1 overflow-y-auto py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-4 pt-4 pb-1 text-[10px] text-gray-400 uppercase tracking-widest">
              {group.label}
            </p>
            <div className="space-y-1 px-2">
              {group.items.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                      isActive
                        ? 'bg-blue-50 text-[#1E6FFF] border border-blue-100'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {session?.user && (
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-[#1E6FFF] flex items-center justify-center text-white font-bold">
              {session.user.name?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{session.user.name}</p>
              <p className="text-xs text-gray-500 truncate">{session.user.email}</p>
            </div>
          </div>
          <button
            onClick={() => setLogoutOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      )}
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} onConfirm={() => { setLogoutOpen(false); window.location.href = '/'; }} />
    </div>
  )
}
