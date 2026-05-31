import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

async function getTokenRole(request: NextRequest): Promise<{ authenticated: boolean; role: string | null }> {
  // getToken decrypts the NextAuth JWE session token and handles
  // both dev (next-auth.session-token) and prod (__Secure-...) cookie names.
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (token) {
    return { authenticated: true, role: (token.role as string) ?? null };
  }

  return { authenticated: false, role: null };
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const auth = await getTokenRole(request);

  // Admin routes (except login page)
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    if (!auth.authenticated || auth.role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  // Already authenticated admin trying to access /admin/login
  if (pathname === "/admin/login" && auth.authenticated && auth.role === "admin") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Protected user route
  if (pathname.startsWith("/dashboard")) {
    if (!auth.authenticated) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Already authenticated user on login page
  if (pathname === "/login" && auth.authenticated) {
    if (auth.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
