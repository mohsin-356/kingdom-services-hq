import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { User } from '@/models/User'

export async function POST(req: NextRequest) {
  await connectDB()
  const { token, password } = await req.json()
  if (!token || !password)
    return NextResponse.json({ error: 'Token and password required' }, { status: 400 })

  const user = await User.findOne({
    password_setup_token: token,
    password_setup_expires: { $gt: new Date() }
  })
  if (!user)
    return NextResponse.json({ error: 'Invalid or expired setup link' }, { status: 400 })

  user.password = password
  user.password_set = true
  user.password_setup_token = undefined
  user.password_setup_expires = undefined
  await user.save()

  return NextResponse.json({ success: true })
}
