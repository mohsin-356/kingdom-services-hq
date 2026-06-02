import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { User } from "@/models/User";

export async function GET() {
  try {
    await connectDB();

    const adminEmail = (
      process.env.ADMIN_EMAIL || "admin@kingdomcomeservices.com"
    ).toLowerCase().trim();
    const adminPassword = (
      process.env.ADMIN_PASSWORD || "KCS@Admin2024!"
    ).trim();

    const admin = await User.findOne({ email: adminEmail }).select("+password");

    return NextResponse.json({
      success: true,
      env: {
        adminEmail: {
          value: adminEmail,
          fromEnv: !!process.env.ADMIN_EMAIL,
        },
        adminPassword: {
          length: adminPassword.length,
          firstChar: adminPassword.charAt(0),
          lastChar: adminPassword.charAt(adminPassword.length - 1),
          fromEnv: !!process.env.ADMIN_PASSWORD,
        },
        nextauthSecret: {
          set: !!process.env.NEXTAUTH_SECRET,
          length: process.env.NEXTAUTH_SECRET?.length || 0,
        },
      },
      database: {
        adminFound: !!admin,
        adminId: admin?._id?.toString() || null,
        hasPasswordHash: !!admin?.password,
        passwordHashPrefix: admin?.password
          ? admin.password.substring(0, 7)
          : null,
        role: admin?.role || null,
      },
      checks: {
        envPasswordLooksLikeHash: adminPassword.startsWith("$2b$") || adminPassword.startsWith("$2a$"),
        envPasswordHasQuotes:
          (adminPassword.startsWith('"') && adminPassword.endsWith('"')) ||
          (adminPassword.startsWith("'") && adminPassword.endsWith("'")),
      },
    });
  } catch (error) {
    console.error("[Debug] Error:", error);
    return NextResponse.json(
      { success: false, error: "Debug check failed" },
      { status: 500 }
    );
  }
}
