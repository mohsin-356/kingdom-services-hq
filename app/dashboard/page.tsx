'use client'

import { useState, useEffect } from 'react'
import { signOut, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { LogoutDialog } from '@/components/site/LogoutDialog'
import { Package, Clock, CheckCircle, Star, Calendar, MapPin, User, Lock, Eye, LogOut } from 'lucide-react'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'bookings' | 'profile'>('bookings')
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [profileData, setProfileData] = useState({ name: '', phone: '' })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (!session) return
    if (session.user.role === 'admin') {
      router.replace('/admin')
      return
    }
    fetchBookings()
    setProfileData({ name: session.user.name || '', phone: '' })
  }, [session, router])

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setBookings(data.bookings || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async () => {
    setIsSaving(true)
    try {
      await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })
      alert('Profile updated!')
    } catch (err) {
      alert('Failed to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const [logoutOpen, setLogoutOpen] = useState(false)

  async function handleLogoutConfirm() {
    await fetch('/api/auth/logout', { method: 'POST' })
    await signOut({ redirect: false })
    window.location.href = '/'
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#020917] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null // useEffect will redirect to /login
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      confirmed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      in_progress: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      completed: 'bg-green-500/10 text-green-500 border-green-500/20',
      cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    }
    return `text-xs px-3 py-1 rounded-full border ${styles[status] || ''}`
  }

  return (
    <div className="min-h-screen bg-[#020917]">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-black text-white mb-1" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>
              Welcome back, {session.user.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-500 text-sm">{session.user.email}</p>
          </div>
          <button
            onClick={() => setLogoutOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-4 py-2 text-sm font-semibold text-gray-400 transition hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </motion.div>

        <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} onConfirm={handleLogoutConfirm} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-10">
          {[
            { label: 'Total Bookings', value: stats.total, icon: Package, color: 'text-blue-500' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-500' },
            { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle, color: 'text-blue-500' },
            { label: 'Completed', value: stats.completed, icon: Star, color: 'text-green-500' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#050E1F] border border-white/10 rounded-xl p-5"
            >
              <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
              <p className="text-4xl font-black text-white" style={{ fontFamily: 'Bebas Neue, sans-serif' }}>
                {stat.value}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-8">
          {(['bookings', 'profile'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-[#1E6FFF] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab === 'bookings' ? 'My Bookings' : 'My Profile'}
            </button>
          ))}
        </div>

        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {loading ? (
              <p className="text-gray-400 text-center py-8">Loading bookings...</p>
            ) : bookings.length === 0 ? (
              <div className="bg-[#050E1F] border border-white/10 rounded-xl p-12 text-center">
                <Package className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No bookings yet.</p>
                <button
                  onClick={() => router.push('/contact')}
                  className="bg-[#1E6FFF] text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-[#1557CC] transition-colors"
                >
                  Book a Service →
                </button>
              </div>
            ) : (
              bookings.map((booking) => (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#050E1F] border border-white/10 hover:border-[rgba(30,111,255,0.3)] rounded-xl p-5 transition-all cursor-pointer"
                  onClick={() => setSelectedBooking(booking)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{booking.service_type}</h3>
                      <span className={getStatusBadge(booking.status)}>{booking.status}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[#1E6FFF] font-mono text-sm font-semibold">{booking.booking_ref}</p>
                      <p className="text-gray-600 text-xs">{new Date(booking.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="text-gray-500 flex items-center gap-2">
                      <MapPin size={14} /> {booking.address}
                    </p>
                    {booking.preferred_date && (
                      <p className="text-gray-600 flex items-center gap-2">
                        <Calendar size={14} /> {booking.preferred_date} {booking.time_slot && `• ${booking.time_slot}`}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-[#050E1F] border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <User size={20} /> Profile Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#1E6FFF]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#1E6FFF]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={session.user.email || ''}
                    disabled
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-gray-500 cursor-not-allowed"
                  />
                </div>
                <button
                  onClick={updateProfile}
                  disabled={isSaving}
                  className="w-full bg-[#1E6FFF] text-white py-2.5 rounded-lg font-semibold hover:bg-[#1557CC] transition-colors disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            <div className="bg-[#050E1F] border border-white/10 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Lock size={20} /> Security
              </h3>
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-4">
                <p className="text-blue-400 text-sm">
                  Password management coming soon. For now, use the password reset link sent to your email.
                </p>
              </div>
            </div>
          </div>
        )}

        {selectedBooking && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-6" onClick={() => setSelectedBooking(null)}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#050E1F] border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Booking Details</h3>
                <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400">Ref</span>
                  <span className="text-[#1E6FFF] font-mono font-semibold">{selectedBooking.booking_ref}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400">Service</span>
                  <span className="text-white font-semibold">{selectedBooking.service_type}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400">Status</span>
                  <span className={getStatusBadge(selectedBooking.status)}>{selectedBooking.status}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-gray-400">Address</span>
                  <span className="text-white text-right">{selectedBooking.address}</span>
                </div>
                {selectedBooking.preferred_date && (
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-gray-400">Date</span>
                    <span className="text-white">{selectedBooking.preferred_date}</span>
                  </div>
                )}
                {selectedBooking.time_slot && (
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-gray-400">Time</span>
                    <span className="text-white">{selectedBooking.time_slot}</span>
                  </div>
                )}
                {selectedBooking.notes && (
                  <div className="py-2">
                    <span className="text-gray-400 block mb-1">Notes</span>
                    <span className="text-white">{selectedBooking.notes}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
