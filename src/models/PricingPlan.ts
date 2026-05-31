import mongoose, { Document, Schema } from 'mongoose'

export interface IPricingPlan extends Document {
  name: string
  description: string
  base_price: number
  max_price?: number
  price_display?: string
  unit: string
  note: string
  badge: string
  variant: 'default' | 'featured' | 'danger'
  is_featured: boolean
  is_active: boolean
  features: string[]
  service_type: string
  order: number
  created_at: Date
  updated_at: Date
}

const PricingPlanSchema = new Schema<IPricingPlan>({
  name:        { type: String, required: true },
  description: { type: String, default: '' },
  base_price:  { type: Number, required: true },
  max_price:   { type: Number, default: null },
  price_display: { type: String, default: '' },
  unit:        { type: String, default: 'flat' },
  note:        { type: String, default: '' },
  badge:       { type: String, default: '' },
  variant:     { type: String, enum: ['default', 'featured', 'danger'], default: 'default' },
  is_featured: { type: Boolean, default: false },
  is_active:   { type: Boolean, default: true },
  features:    [{ type: String }],
  service_type:{ type: String, required: true },
  order:       { type: Number, default: 0 },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

PricingPlanSchema.index({ order: 1 })
PricingPlanSchema.index({ is_active: 1 })

export const PricingPlan = mongoose.models.PricingPlan ||
  mongoose.model<IPricingPlan>('PricingPlan', PricingPlanSchema)
