import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { GalleryCategory } from '@/models/GalleryCategory'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const { id } = await params
  const category = await GalleryCategory.findByIdAndDelete(id)
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ success: true })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { id } = await params

  if (body.name) {
    body.slug = body.name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }

  const category = await GalleryCategory.findByIdAndUpdate(id, body, { new: true })
  return NextResponse.json({ success: true, category })
}
