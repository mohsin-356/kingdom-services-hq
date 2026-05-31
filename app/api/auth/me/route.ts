import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json(
      { success: false, authenticated: false },
      { status: 401 }
    );
  }
  return NextResponse.json({
    success: true,
    authenticated: true,
    user: session.user,
  });
}
