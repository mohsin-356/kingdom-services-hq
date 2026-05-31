import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/nextauth'
import { transporter } from '@/lib/mailer'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin')
    return NextResponse.json({ error: 'Admin only' }, { status: 403 })

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: '✅ Test Email — Kingdom Come Services Admin',
    html: `<div style="font-family:Arial;padding:24px;background:#f0f4ff;border-radius:12px;max-width:400px">
      <h2 style="color:#1E6FFF">Email working! ✅</h2>
      <p style="color:#6b7a9d">Your Kingdom Come Services admin email notifications are configured correctly.</p>
    </div>`,
  })
  return NextResponse.json({ success: true })
}
