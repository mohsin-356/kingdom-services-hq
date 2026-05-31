import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { Booking } from '@/models/Booking'
import { User } from '@/models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'
import { sendBookingConfirmation, sendAdminBookingAlert } from '@/lib/mailer'
import crypto from 'crypto'

function generateRef(): string {
  return 'KCS-' + crypto.randomBytes(3).toString('hex').toUpperCase()
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const session = await getServerSession(authOptions)

    let userId = null
    let isNewUser = false

    if (session?.user?.email) {
      const user = await User.findOne({ email: session.user.email })
      if (user) userId = user._id
    }
    else if (body.email) {
      let user = await User.findOne({ email: body.email })
      if (!user) {
        const setupToken = crypto.randomBytes(32).toString('hex')
        user = await User.create({
          name: body.customer_name,
          email: body.email,
          phone: body.phone,
          role: 'user',
          password_set: false,
          password_setup_token: setupToken,
          password_setup_expires: new Date(Date.now() + 48 * 60 * 60 * 1000),
        })
        isNewUser = true
        const { sendPasswordSetupEmail } = await import('@/lib/mailer')
        sendPasswordSetupEmail(user, setupToken).catch(console.error)
      }
      userId = user._id
    }

    const booking = await Booking.create({
      ...body,
      booking_ref: generateRef(),
      user_id: userId,
      guest_email: userId ? null : body.email,
    })

    if (userId) {
      await User.findByIdAndUpdate(userId, {
        $inc: { total_bookings: 1, pending_bookings: 1 }
      })
    }

    if (body.email) {
      sendBookingConfirmation(booking).catch(console.error)
    }
    sendAdminBookingAlert(booking).catch(console.error)

    return NextResponse.json({ success: true, booking, isNewUser }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const page   = parseInt(searchParams.get('page') || '1')
    const limit  = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const from   = searchParams.get('from')
    const to     = searchParams.get('to')
    const skip   = (page - 1) * limit

    let query: any = {}

    if (session.user.role === 'admin') {
      if (status && status !== 'all') query.status = status
      if (search) query.$or = [
        { customer_name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { booking_ref: { $regex: search, $options: 'i' } },
        { service_type: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ]
      if (from || to) {
        query.created_at = {}
        if (from) query.created_at.$gte = new Date(from)
        if (to)   query.created_at.$lte = new Date(to + 'T23:59:59')
      }
    } else {
      const user = await User.findOne({ email: session.user.email })
      if (!user) return NextResponse.json({ bookings: [] })
      query.user_id = user._id
    }

    const [bookings, total] = await Promise.all([
      Booking.find(query).sort({ created_at: -1 }).skip(skip).limit(limit).lean(),
      Booking.countDocuments(query),
    ])

    return NextResponse.json({ bookings, total, page, pages: Math.ceil(total / limit) })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
