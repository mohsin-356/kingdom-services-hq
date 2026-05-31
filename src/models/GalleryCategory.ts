import mongoose, { Document, Schema } from 'mongoose'

export interface IGalleryCategory extends Document {
  name: string
  slug: string
  description?: string
  order: number
  is_active: boolean
  created_at: Date
  updated_at: Date
}

const GalleryCategorySchema = new Schema<IGalleryCategory>({
  name:        { type: String, required: true, unique: true },
  slug:        { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  order:       { type: Number, default: 0 },
  is_active:   { type: Boolean, default: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

GalleryCategorySchema.index({ slug: 1 })
GalleryCategorySchema.index({ order: 1 })

export const GalleryCategory = mongoose.models.GalleryCategory ||
  mongoose.model<IGalleryCategory>('GalleryCategory', GalleryCategorySchema)
