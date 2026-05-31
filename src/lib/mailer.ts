import nodemailer from 'nodemailer'

export const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendBookingConfirmation(booking: any) {
  const html = `
  <!DOCTYPE html><html><head><meta charset="UTF-8">
  <style>
    body{font-family:'Helvetica Neue',Arial,sans-serif;background:#f0f4ff;margin:0;padding:20px}
    .wrap{max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)}
    .header{background:linear-gradient(135deg,#050E1F 0%,#0D1F3C 100%);padding:32px;text-align:center}
    .logo{color:#fff;font-size:26px;font-weight:900;letter-spacing:6px;margin:0}
    .tagline{color:#1E6FFF;font-size:11px;letter-spacing:4px;margin:4px 0 0}
    .body{padding:36px}
    .greeting{font-size:19px;color:#0f1f5c;font-weight:700;margin-bottom:8px}
    .intro{color:#6b7a9d;font-size:14px;line-height:1.7;margin-bottom:28px}
    .ref-box{background:#f0f4ff;border:2px solid #1E6FFF;border-radius:12px;padding:18px;text-align:center;margin-bottom:28px}
    .ref-label{font-size:11px;color:#6b7a9d;letter-spacing:3px;text-transform:uppercase;margin:0 0 6px}
    .ref-num{font-size:26px;font-weight:900;color:#1E6FFF;letter-spacing:3px}
    .card{background:#f8faff;border-radius:12px;padding:22px;margin-bottom:28px}
    .row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #e4e9f5}
    .row:last-child{border-bottom:none}
    .lbl{color:#6b7a9d;font-size:13px}
    .val{color:#0f1f5c;font-size:13px;font-weight:600;text-align:right;max-width:60%}
    .badge{display:inline-block;background:#FFF3CD;color:#856404;border:1px solid #FFECB5;border-radius:999px;padding:3px 14px;font-size:12px;font-weight:600}
    .cta{display:inline-block;background:#1E6FFF;color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:14px;margin-top:8px}
    .footer{background:#050E1F;padding:24px;text-align:center}
    .footer p{color:#6b7a9d;font-size:12px;margin:4px 0}
    .footer a{color:#1E6FFF;text-decoration:none}
  </style></head><body>
  <div class="wrap">
    <div class="header">
      <p class="logo">KINGDOM COME</p>
      <p class="tagline">SERVICES · JACKSON, MS</p>
    </div>
    <div class="body">
      <p class="greeting">Hi ${booking.customer_name}! 👋</p>
      <p class="intro">Thank you for choosing Kingdom Come Services! We've received your request and our team will contact you within 2 hours to confirm your appointment.</p>
      <div class="ref-box">
        <p class="ref-label">Your Booking Reference</p>
        <div class="ref-num">${booking.booking_ref}</div>
      </div>
      <div class="card">
        <div class="row"><span class="lbl">Service</span><span class="val">${booking.service_type}</span></div>
        ${booking.preferred_date ? `<div class="row"><span class="lbl">Preferred Date</span><span class="val">${booking.preferred_date}</span></div>` : ''}
        ${booking.time_slot ? `<div class="row"><span class="lbl">Time Slot</span><span class="val">${booking.time_slot}</span></div>` : ''}
        <div class="row"><span class="lbl">Address</span><span class="val">${booking.address}</span></div>
        ${booking.distance_mi ? `<div class="row"><span class="lbl">Distance</span><span class="val">${booking.distance_mi} miles</span></div>` : ''}
        ${booking.price_estimate ? `<div class="row"><span class="lbl">Price Estimate</span><span class="val">$${booking.price_estimate}</span></div>` : ''}
        <div class="row"><span class="lbl">Status</span><span class="val"><span class="badge">⏳ Pending Confirmation</span></span></div>
      </div>
      <p style="color:#6b7a9d;font-size:13px;margin-bottom:16px">Questions? We're available 7 days a week:</p>
      <a href="tel:+16013334444" class="cta">📞 Call (601) 333-4444</a>
      <p style="color:#6b7a9d;font-size:12px;margin-top:20px">📍 Serving Jackson, MS and 30–50 miles out</p>
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Kingdom Come Services · Jackson, Mississippi</p>
      <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}">kingdomcomeservices.com</a></p>
    </div>
  </div>
  </body></html>`

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: booking.email,
    subject: `✅ Booking Confirmed: ${booking.booking_ref} — Kingdom Come Services`,
    html,
  })
}

export async function sendAdminBookingAlert(booking: any) {
  const html = `
  <!DOCTYPE html><html><head><meta charset="UTF-8">
  <style>
    body{font-family:Arial,sans-serif;background:#f0f4ff;margin:0;padding:20px}
    .wrap{max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden}
    .header{background:#050E1F;padding:22px 28px}
    .header h1{color:#1E6FFF;font-size:16px;margin:0;letter-spacing:3px}
    .alert{background:#1E6FFF;padding:16px 28px}
    .alert p{color:#fff;margin:0;font-weight:700;font-size:15px}
    .body{padding:28px}
    .row{display:flex;gap:16px;padding:9px 0;border-bottom:1px solid #f0f4ff}
    .row:last-child{border-bottom:none}
    .lbl{color:#6b7a9d;font-size:13px;min-width:150px}
    .val{color:#0f1f5c;font-size:13px;font-weight:600}
    .cta{display:inline-block;background:#1E6FFF;color:#fff;text-decoration:none;padding:13px 28px;border-radius:9px;font-weight:700;font-size:14px;margin-top:20px}
  </style></head><body>
  <div class="wrap">
    <div class="header"><h1>🔔 KINGDOM COME · NEW BOOKING ALERT</h1></div>
    <div class="alert"><p>New booking received — action required</p></div>
    <div class="body">
      <div class="row"><span class="lbl">Booking Ref</span><span class="val">${booking.booking_ref}</span></div>
      <div class="row"><span class="lbl">Customer</span><span class="val">${booking.customer_name}</span></div>
      <div class="row"><span class="lbl">Phone</span><span class="val">${booking.phone}</span></div>
      <div class="row"><span class="lbl">Email</span><span class="val">${booking.email || 'Not provided'}</span></div>
      <div class="row"><span class="lbl">Service</span><span class="val">${booking.service_type}</span></div>
      <div class="row"><span class="lbl">Date</span><span class="val">${booking.preferred_date || 'Flexible'}</span></div>
      <div class="row"><span class="lbl">Time</span><span class="val">${booking.time_slot || 'Flexible'}</span></div>
      <div class="row"><span class="lbl">Address</span><span class="val">${booking.address}</span></div>
      <div class="row"><span class="lbl">Notes</span><span class="val">${booking.notes || 'None'}</span></div>
      <div class="row"><span class="lbl">Account</span><span class="val">${booking.user_id ? '✅ Registered User' : '👤 Guest'}</span></div>
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/admin/bookings" class="cta">→ Open Admin Dashboard</a>
    </div>
  </div>
  </body></html>`

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: `🚨 NEW BOOKING: ${booking.booking_ref} — ${booking.service_type} — ${booking.customer_name}`,
    html,
  })
}

export async function sendStatusUpdateEmail(booking: any) {
  const map: Record<string, { emoji: string; headline: string; message: string }> = {
    confirmed:   { emoji: '✅', headline: 'Booking Confirmed!', message: 'Great news! Our team has confirmed your appointment. We will arrive at your scheduled time, ready to get to work.' },
    in_progress: { emoji: '🚛', headline: 'Crew On The Way!', message: "Our crew is currently en route to your location. We'll be there shortly!" },
    completed:   { emoji: '🎉', headline: 'Job Complete!', message: 'Thank you for choosing Kingdom Come Services. We hope you love your clean, junk-free space! Please leave us a review.' },
    cancelled:   { emoji: '❌', headline: 'Booking Cancelled', message: 'Your booking has been cancelled. Please call us to reschedule at your convenience.' },
  }
  const info = map[booking.status]
  if (!info || !booking.email) return

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: booking.email,
    subject: `${info.emoji} ${info.headline} — ${booking.booking_ref}`,
    html: `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">
      <div style="background:#050E1F;padding:24px;text-align:center">
        <p style="color:#fff;font-size:22px;font-weight:900;letter-spacing:5px;margin:0">KINGDOM COME</p>
        <p style="color:#1E6FFF;font-size:10px;letter-spacing:4px;margin:4px 0 0">SERVICES</p>
      </div>
      <div style="padding:36px;text-align:center">
        <div style="font-size:52px;margin-bottom:16px">${info.emoji}</div>
        <h2 style="color:#0f1f5c;font-size:22px;margin-bottom:10px">${info.headline}</h2>
        <p style="color:#6b7a9d;font-size:14px;line-height:1.7;margin-bottom:28px">${info.message}</p>
        <div style="background:#f0f4ff;border-radius:10px;padding:16px;margin-bottom:24px">
          <p style="margin:0;color:#1E6FFF;font-weight:900;font-size:20px">${booking.booking_ref}</p>
          <p style="margin:6px 0 0;color:#6b7a9d;font-size:12px">${booking.service_type}</p>
        </div>
        <p style="color:#6b7a9d;font-size:13px">Questions? <a href="tel:+16013334444" style="color:#1E6FFF">(601) 333-4444</a></p>
      </div>
    </div>`,
  })
}

export async function sendPasswordSetupEmail(user: any, setupToken: string) {
  const setupUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/setup-password?token=${setupToken}` 
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: '🔐 Set Up Your Kingdom Come Services Account Password',
    html: `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden">
      <div style="background:#050E1F;padding:24px;text-align:center">
        <p style="color:#fff;font-size:22px;font-weight:900;letter-spacing:5px;margin:0">KINGDOM COME</p>
        <p style="color:#1E6FFF;font-size:10px;letter-spacing:4px;margin:4px 0 0">SERVICES</p>
      </div>
      <div style="padding:36px">
        <h2 style="color:#0f1f5c">Your account is ready! 🎉</h2>
        <p style="color:#6b7a9d;font-size:14px;line-height:1.7">Hi ${user.name}, a Kingdom Come Services account has been created for you using your email <strong>${user.email}</strong>. Set up a password to track your bookings anytime.</p>
        <div style="text-align:center;margin:32px 0">
          <a href="${setupUrl}" style="display:inline-block;background:#1E6FFF;color:#fff;text-decoration:none;padding:16px 36px;border-radius:12px;font-weight:700;font-size:15px">Set Up My Password →</a>
        </div>
        <p style="color:#6b7a9d;font-size:12px;text-align:center">This link expires in 48 hours. If you didn't book with us, ignore this email.</p>
      </div>
    </div>`,
  })
}
