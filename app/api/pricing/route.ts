import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { PricingPlan } from '@/models/PricingPlan'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function GET(req: NextRequest) {
  await connectDB()
  const { searchParams } = new URL(req.url)
  const includeInactive = searchParams.get('all') === 'true'

  const query = includeInactive ? {} : { is_active: true }
  const plans = await PricingPlan.find(query).sort({ order: 1 }).lean()
  return NextResponse.json({ plans })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()

  const {
    name, description, base_price, max_price, price_display,
    unit, note, badge, variant, is_featured, is_active,
    features, service_type, order
  } = body

  if (!name || base_price === undefined || !service_type) {
    return NextResponse.json({ error: 'Name, base_price, and service_type are required' }, { status: 400 })
  }

  const plan = await PricingPlan.create({
    name: name.trim(),
    description: description?.trim() || '',
    base_price: Number(base_price),
    max_price: max_price !== undefined && max_price !== null ? Number(max_price) : null,
    price_display: price_display?.trim() || '',
    unit: unit?.trim() || 'flat',
    note: note?.trim() || '',
    badge: badge?.trim() || '',
    variant: variant || 'default',
    is_featured: is_featured ?? false,
    is_active: is_active ?? true,
    features: Array.isArray(features) ? features.filter((f: string) => f.trim()) : [],
    service_type: service_type.trim(),
    order: order ?? 0,
  })

  return NextResponse.json({ success: true, plan }, { status: 201 })
}
