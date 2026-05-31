import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  name: string
  email: string
  password?: string
  googleId?: string
  image?: string
  role: 'user' | 'admin'
  phone?: string
  password_set: boolean
  password_setup_token?: string
  password_setup_expires?: Date
  total_bookings: number
  completed_bookings: number
  pending_bookings: number
  confirmed_bookings: number
  cancelled_bookings: number
  last_login?: Date
  created_at: Date
  updated_at: Date
  comparePassword(candidate: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>({
  name:           { type: String, required: true, trim: true },
  email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:       { type: String, select: false },
  googleId:       { type: String, sparse: true },
  image:          { type: String, default: null },
  role:           { type: String, enum: ['user', 'admin'], default: 'user' },
  phone:          { type: String, default: '' },
  password_set:   { type: Boolean, default: false },
  password_setup_token:   { type: String, default: null },
  password_setup_expires: { type: Date, default: null },
  total_bookings:     { type: Number, default: 0 },
  completed_bookings: { type: Number, default: 0 },
  pending_bookings:   { type: Number, default: 0 },
  confirmed_bookings: { type: Number, default: 0 },
  cancelled_bookings: { type: Number, default: 0 },
  last_login:     { type: Date, default: null },
  created_at:     { type: Date, default: Date.now },
  updated_at:     { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } })

UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return
  if (this.password.startsWith('$2b$') || this.password.startsWith('$2a$')) return
  this.password = await bcrypt.hash(this.password, 12)
})

UserSchema.methods.comparePassword = async function (candidate: string) {
  if (!this.password) return false
  return bcrypt.compare(candidate, this.password)
}

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
