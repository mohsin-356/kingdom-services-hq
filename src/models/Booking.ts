import mongoose, { Document, Schema } from 'mongoose'

export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'

export interface IBooking extends Document {
  booking_ref: string
  user_id?: mongoose.Types.ObjectId
  guest_email?: string
  customer_name: string
  phone: string
  email?: string
  service_type: string
  address: string
  preferred_date?: string
  time_slot?: string
  notes?: string
  admin_notes?: string
  status: BookingStatus
  distance_mi?: number
  price_estimate?: number
  created_at: Date
  updated_at: Date
}

const BookingSchema = new Schema<IBooking>({
  booking_ref:   { type: String, required: true, unique: true },
  user_id:       { type: Schema.Types.ObjectId, ref: 'User', default: null },
  guest_email:   { type: String, default: null },
  customer_name: { type: String, required: true },
  phone:         { type: String, required: true },
  email:         { type: String, default: null },
  service_type:  { type: String, required: true },
  address:       { type: String, required: true },
  preferred_date:{ type: String, default: null },
  time_slot:     { type: String, default: null },
  notes:         { type: String, default: '' },
  admin_notes:   { type: String, default: '' },
  status:        { type: String, enum: ['pending','confirmed','in_progress','completed','cancelled'], default: 'pending' },
  distance_mi:   { type: Number, default: null },
  price_estimate:{ type: Number, default: null },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

BookingSchema.index({ status: 1 })
BookingSchema.index({ service_type: 1 })
BookingSchema.index({ created_at: -1 })
BookingSchema.index({ user_id: 1 })

export const Booking = mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema)
