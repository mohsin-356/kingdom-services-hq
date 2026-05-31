import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { GalleryImage } from '@/models/GalleryImage'
import { deleteImage } from '@/lib/cloudinary'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  const { confirm_password } = await req.json()
  if (confirm_password !== process.env.ADMIN_PASSWORD)
    return NextResponse.json({ error: 'Invalid admin password' }, { status: 401 })

  await connectDB()
  const { id } = await params
  const image = await GalleryImage.findByIdAndDelete(id)
  if (!image) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await deleteImage(image.cloudinary_public_id)

  return NextResponse.json({ success: true })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await connectDB()
  const body = await req.json()
  const { id } = await params
  const image = await GalleryImage.findByIdAndUpdate(id, body, { new: true })
  return NextResponse.json({ success: true, image })
}
