import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { Booking } from '@/models/Booking'
import { User } from '@/models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'
import { sendStatusUpdateEmail } from '@/lib/mailer'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { id } = await params
  const oldBooking = await Booking.findById(id)
  if (!oldBooking) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await Booking.findByIdAndUpdate(
    id,
    { ...(body.status && { status: body.status }), ...(body.admin_notes !== undefined && { admin_notes: body.admin_notes }) },
    { new: true }
  )

  if (body.status && body.status !== oldBooking.status && updated?.user_id) {
    const statusMap: Record<string, string> = {
      pending: 'pending_bookings', confirmed: 'confirmed_bookings',
      completed: 'completed_bookings', cancelled: 'cancelled_bookings',
    }
    const oldField = statusMap[oldBooking.status]
    const newField = statusMap[body.status]
    const update: any = {}
    if (oldField) update[`$inc`] = { ...(update.$inc || {}), [oldField]: -1 }
    if (newField) update.$inc = { ...(update.$inc || {}), [newField]: 1 }
    if (Object.keys(update).length) await User.findByIdAndUpdate(updated.user_id, update)
  }

  if (body.status && body.status !== oldBooking.status) {
    sendStatusUpdateEmail(updated).catch(console.error)
  }

  return NextResponse.json({ success: true, booking: updated })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const { id } = await params
  const booking = await Booking.findByIdAndDelete(id)
  if (booking?.user_id) {
    await User.findByIdAndUpdate(booking.user_id, {
      $inc: { total_bookings: -1, [`${booking.status}_bookings`]: -1 }
    })
  }
  return NextResponse.json({ success: true })
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const { id } = await params
  const booking = await Booking.findById(id).lean()
  return NextResponse.json({ booking })
}
