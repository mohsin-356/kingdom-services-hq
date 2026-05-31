import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { User } from '@/models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const { current_password, new_password } = await req.json()
  const user = await User.findOne({ email: session.user.email })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  const valid = await user.comparePassword(current_password)
  if (!valid) return NextResponse.json({ error: 'Current password incorrect' }, { status: 400 })
  user.password = new_password
  await user.save()
  return NextResponse.json({ success: true })
}
