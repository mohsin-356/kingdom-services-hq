import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { User } from '@/models/User'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const { name, phone } = await req.json()
  const user = await User.findOneAndUpdate(
    { email: session.user.email },
    { name, phone },
    { new: true }
  ).select('-password')
  return NextResponse.json({ success: true, user })
}
