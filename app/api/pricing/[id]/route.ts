import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { PricingPlan } from '@/models/PricingPlan'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { id } = await params

  const update: Record<string, any> = {}
  const stringFields = ['name', 'description', 'unit', 'note', 'badge', 'variant', 'service_type', 'price_display']
  const numberFields = ['base_price', 'max_price', 'order']
  const booleanFields = ['is_featured', 'is_active']

  for (const key of stringFields) {
    if (body[key] !== undefined) update[key] = body[key]
  }
  for (const key of numberFields) {
    if (body[key] !== undefined) update[key] = Number(body[key])
  }
  for (const key of booleanFields) {
    if (body[key] !== undefined) update[key] = Boolean(body[key])
  }
  if (body.features !== undefined) {
    update.features = Array.isArray(body.features) ? body.features.filter((f: string) => f.trim()) : []
  }

  const plan = await PricingPlan.findByIdAndUpdate(id, update, { new: true })
  if (!plan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true, plan })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const { id } = await params
  const plan = await PricingPlan.findByIdAndDelete(id)
  if (!plan) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true })
}
