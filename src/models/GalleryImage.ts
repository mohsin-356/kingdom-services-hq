import mongoose, { Document, Schema } from 'mongoose'

export interface IGalleryImage extends Document {
  title: string
  description?: string
  cloudinary_public_id: string
  cloudinary_url: string
  cloudinary_thumbnail_url: string
  category: string
  service_type?: string
  before_after_pair?: string
  is_before: boolean
  order: number
  is_active: boolean
  created_at: Date
  updated_at: Date
}

const GalleryImageSchema = new Schema<IGalleryImage>({
  title:                   { type: String, required: true },
  description:             { type: String, default: '' },
  cloudinary_public_id:    { type: String, required: true },
  cloudinary_url:          { type: String, required: true },
  cloudinary_thumbnail_url:{ type: String, required: true },
  category:                { type: String, required: true, default: 'general' },
  service_type:            { type: String, default: null },
  before_after_pair:       { type: String, default: null },
  is_before:               { type: Boolean, default: false },
  order:                   { type: Number, default: 0 },
  is_active:               { type: Boolean, default: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

GalleryImageSchema.index({ category: 1 })
GalleryImageSchema.index({ service_type: 1 })
GalleryImageSchema.index({ before_after_pair: 1 })

export const GalleryImage = mongoose.models.GalleryImage ||
  mongoose.model<IGalleryImage>('GalleryImage', GalleryImageSchema)
