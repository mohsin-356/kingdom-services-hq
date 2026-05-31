import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { GalleryImage } from '@/models/GalleryImage'
import { uploadImage } from '@/lib/cloudinary'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function GET(req: NextRequest) {
  await connectDB()
  const { searchParams } = new URL(req.url)
  const category     = searchParams.get('category')
  const service_type = searchParams.get('service_type')
  const limit        = parseInt(searchParams.get('limit') || '100')

  const query: any = { is_active: true }
  if (category)     query.category = category
  if (service_type) query.service_type = service_type

  const images = await GalleryImage.find(query).sort({ order: 1, created_at: -1 }).limit(limit).lean()
  return NextResponse.json({ images })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { file, title, description, category, service_type, before_after_pair, is_before, order } = body

  const uploaded = await uploadImage(
    file,
    category === 'before-after' ? 'before-after' : category === 'gallery' ? 'gallery' : 'services'
  )

  const image = await GalleryImage.create({
    title, description, category,
    service_type: service_type || null,
    before_after_pair: before_after_pair || null,
    is_before: is_before ?? false,
    cloudinary_public_id: uploaded.public_id,
    cloudinary_url: uploaded.url,
    cloudinary_thumbnail_url: uploaded.thumbnail_url,
    order: order ?? 0,
  })

  return NextResponse.json({ success: true, image }, { status: 201 })
}
