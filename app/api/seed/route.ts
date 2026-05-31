import connectDB from '@/lib/mongodb'
import { User } from '@/models/User'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

export async function GET() {
  try {
    await connectDB()

    // 1. Fix googleId index
    try {
      if (mongoose.connection.db) {
        await mongoose.connection.db.collection('users').dropIndex('googleId_1')
      }
    } catch (e) {
      // Index may not exist, ignore error
    }

    // 2. Remove null googleId from all documents
    await User.updateMany({ googleId: null }, { $unset: { googleId: 1 } })

    // 3. Create admin user safely
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@kingdomcomeservices.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'KCS@Admin2024!'

    const existingAdmin = await User.findOne({ email: adminEmail }).select('+password')
    if (!existingAdmin) {
      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      })
    } else {
      // Verify the hash is correct
      const isValid = await bcrypt.compare(adminPassword, existingAdmin.password || '')
      if (!isValid) {
        const hashed = await bcrypt.hash(adminPassword, 12)
        await User.updateOne({ _id: existingAdmin._id }, { $set: { password: hashed } })
      }
    }

    // 4. Ensure sparse googleId index
    try {
      await User.collection.createIndex({ googleId: 1 }, { sparse: true, unique: false })
    } catch {
      // Index may already exist
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      adminEmail,
    })
  } catch (error) {
    console.error('[Seed] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Seed failed' },
      { status: 500 }
    )
  }
}
