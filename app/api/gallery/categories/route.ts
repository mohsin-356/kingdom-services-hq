import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { GalleryCategory } from '@/models/GalleryCategory'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function GET(req: NextRequest) {
  await connectDB()
  const { searchParams } = new URL(req.url)
  const includeInactive = searchParams.get('all') === 'true'

  const query: any = includeInactive ? {} : { is_active: true }
  const categories = await GalleryCategory.find(query).sort({ order: 1, name: 1 }).lean()
  return NextResponse.json({ categories })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { name, description, order } = body

  const slug = name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  const existing = await GalleryCategory.findOne({ slug })
  if (existing)
    return NextResponse.json({ error: 'Category already exists' }, { status: 409 })

  const category = await GalleryCategory.create({
    name: name.trim(),
    slug,
    description: description || '',
    order: order ?? 0,
  })

  return NextResponse.json({ success: true, category }, { status: 201 })
}
