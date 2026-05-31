import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { Booking } from '@/models/Booking'
import { User } from '@/models/User'
import Revenue from '@/models/Revenue'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

  const [
    totalBookings, pendingCount, confirmedCount,
    inProgressCount, completedCount, cancelledCount,
    totalUsers, thisMonthBookings, lastMonthBookings,
    recentBookings, bookingsByService, bookingsByMonth,
    totalRevenue,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'in_progress' }),
    Booking.countDocuments({ status: 'completed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    User.countDocuments({ role: 'user' }),
    Booking.countDocuments({ created_at: { $gte: startOfMonth } }),
    Booking.countDocuments({ created_at: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
    Booking.find().sort({ created_at: -1 }).limit(8).lean(),
    Booking.aggregate([
      { $group: { _id: '$service_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }, { $limit: 10 }
    ]),
    Booking.aggregate([
      { $group: {
        _id: { year: { $year: '$created_at' }, month: { $month: '$created_at' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]),
    Revenue.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ])

  const monthGrowth = lastMonthBookings > 0
    ? (((thisMonthBookings - lastMonthBookings) / lastMonthBookings) * 100).toFixed(1)
    : '0'

  return NextResponse.json({
    stats: {
      totalBookings, pendingCount, confirmedCount, inProgressCount,
      completedCount, cancelledCount, totalUsers,
      thisMonthBookings, lastMonthBookings, monthGrowth,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
    recentBookings,
    bookingsByService,
    bookingsByMonth,
  })
}
