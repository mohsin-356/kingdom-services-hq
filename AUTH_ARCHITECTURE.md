# Kingdom Come Services - Authentication Architecture Documentation

> **Project**: Kingdom Come Services Website  
> **Tech Stack**: Next.js 14 (App Router), NextAuth.js v5, MongoDB + Mongoose, bcryptjs, jose (JWT), TailwindCSS  
> **Last Updated**: 2026-05-31  

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Files & Their Roles](#2-files--their-roles)
3. [Complete Auth Flow (Data Flow)](#3-complete-auth-flow-data-flow)
4. [All Functions / Methods Reference](#4-all-functions--methods-reference)
5. [Bugs Found & Fixes Applied](#5-bugs-found--fixes-applied)
6. [Critical Architecture Issues](#6-critical-architecture-issues)
7. [Environment Variables](#7-environment-variables)
8. [Testing Steps](#8-testing-steps)
9. [Recommendations for Future](#9-recommendations-for-future)

---

## 1. Architecture Overview

### 1.1 Dual Authentication System (Problematic Design)

This project uses **TWO** overlapping authentication systems:

| System | Cookie Name | Library | Purpose |
|--------|-------------|---------|---------|
| **NextAuth.js** | `next-auth.session-token` | `next-auth` | Primary OAuth + Credentials auth |
| **Custom JWT** | `auth_token` | `jose` (manual) | Legacy/parallel auth |

**Why this is problematic:**  
When both cookies exist, the system can get confused about which session is "active". A stale `auth_token` cookie can override or conflict with a valid NextAuth session, causing:
- Wrong role detection (user treated as admin or vice versa)
- Logout not fully clearing sessions
- Account switching failures
- Redirect loops

### 1.2 Authentication Methods Supported

1. **Email + Password (Credentials)** - via NextAuth `CredentialsProvider`
2. **Google OAuth** - via NextAuth `GoogleProvider`
3. **Custom JWT Token** - legacy system using `jose` library

### 1.3 Role-Based Access Control (RBAC)

| Role | Routes | Description |
|------|--------|-------------|
| `admin` | `/admin/*` | Full access to admin dashboard |
| `user` | `/dashboard` | Normal user bookings/profile access |
| `guest` | `/`, `/login`, `/services` | Public pages only |

### 1.4 Session Strategy

- **JWT Strategy** (not database sessions)
- **Max Age**: 7 days (`60 * 60 * 24 * 7`)
- **Token stored in**: HTTP-only cookie (`next-auth.session-token`)
- **Custom JWT**: Also 7 days, stored in `auth_token` cookie

---

## 2. Files & Their Roles

### Core Auth Configuration

| File | Role |
|------|------|
| `src/lib/nextauth.ts` | **MAIN AUTH CONFIG** - NextAuth options, providers, callbacks |
| `src/lib/auth.ts` | Custom JWT utilities (sign, verify, cookie management) |
| `src/models/User.ts` | Mongoose User schema with password hashing hook |
| `middleware.ts` | Route protection - checks tokens and redirects |
| `src/components/providers/SessionProvider.tsx` | Wraps app with NextAuth session context |

### API Routes

| File | Role |
|------|------|
| `app/api/auth/[...nextauth]/route.ts` | NextAuth API endpoint handler (re-exports from `src/lib/nextauth.ts`) |
| `app/api/auth/signup/route.ts` | Standalone signup API (creates user, no JWT cookie anymore) |
| `app/api/auth/logout/route.ts` | Clears BOTH `auth_token` and `next-auth.session-token` cookies |
| `app/api/auth/me/route.ts` | Returns current user info (NextAuth first, then custom JWT fallback) |
| `app/api/seed/route.ts` | Resets DB: drops bad indexes, creates admin user, seeds pricing |

### Pages (UI)

| File | Role |
|------|------|
| `app/login/page.tsx` | User login + signup (dual mode) + Google OAuth |
| `app/admin/login/page.tsx` | Admin-only login page |
| `app/admin/page.tsx` | Admin dashboard with logout |
| `app/admin/layout.tsx` | Admin layout with auth guard (redirects non-admin) |
| `app/dashboard/page.tsx` | User dashboard with bookings + logout button |
| `src/components/site/Navbar.tsx` | Navigation with login/logout/Dashboard buttons |

---

## 3. Complete Auth Flow (Data Flow)

### 3.1 User Registration (Signup)

```
User fills form (name, email, password)
    |
    v
POST /api/auth/signup
    |
    v
connectDB() -> User.findOne({email}) // check duplicate
    |
    v
User.create({name, email, password}) // pre('save') hook hashes password with bcrypt
    |
    v
Returns {success: true, data: {id, name, email, role}}
    |
    v
Frontend calls signIn("credentials", {email, password, redirect: false})
    |
    v
NextAuth authorize() runs -> bcrypt.compare() -> returns user object
    |
    v
JWT token created -> Cookie "next-auth.session-token" set
    |
    v
Session available via useSession() hook
    |
    v
useEffect redirects to /dashboard
```

### 3.2 User Login (Credentials)

```
User enters email + password
    |
    v
signIn("credentials", {email, password, redirect: false})
    |
    v
NextAuth authorize() in src/lib/nextauth.ts
    |
    v
connectDB() -> User.findOne({email}).select("+password")
    |
    v
bcrypt.compare(typedPassword, user.password)
    |
    v
If valid: return {id, name, email, role}
    |
    v
NextAuth creates JWT session token
    |
    v
Cookie "next-auth.session-token" = JWT token
    |
    v
session.user = {id, name, email, role} available globally
```

### 3.3 Admin Login

```
Admin enters admin email + password
    |
    v
signIn("credentials", {email, password, redirect: false})
    |
    v
NextAuth authorize() detects admin email
    |
    v
IF email matches ADMIN_EMAIL env var:
    - Check typedPassword === ADMIN_PASSWORD (plaintext compare first)
    - Find admin in DB
    - IF not exists: User.create({...admin data, password: adminPassword})
    - IF exists but hash mismatch: admin.password = adminPassword; await admin.save() // pre-save hook hashes
    - Return admin user object
    |
    v
JWT session created -> Cookie set
    |
    v
useSession() updates -> useEffect redirects to /admin
```

### 3.4 Google OAuth Login

```
User clicks "Continue with Google"
    |
    v
signIn("google", {callbackUrl: "/dashboard"})
    |
    v
Google OAuth flow (redirects to Google, back to callback)
    |
    v
NextAuth signIn callback runs
    |
    v
IF provider === "google":
    - connectDB()
    - Find user by email
    - IF not found: User.create({name, email, googleId, image, role: "user"})
    - IF found but no googleId: existing.googleId = user.id; existing.save()
    |
    v
NextAuth JWT callback: enrich token with DB role
    |
    v
Session callback: session.user.role = token.role
    |
    v
Redirect to /dashboard
```

### 3.5 Logout Flow

```
User clicks "Logout" / "Sign out"
    |
    v
Two things happen:
1. POST /api/auth/logout
   - clearAuthCookie() -> clears "auth_token"
   - cookieStore.set("next-auth.session-token", "", {maxAge: 0}) -> clears NextAuth cookie
2. signOut({redirect: false}) -> NextAuth clears client-side session state
    |
    v
router.push("/") -> manual redirect to homepage
```

### 3.6 Session Validation (Middleware)

```
Every request goes through middleware.ts
    |
    v
getTokenRole(request):
    1. Check "next-auth.session-token" cookie FIRST
       - jwtVerify with NEXTAUTH_SECRET
       - Return {token: true, role: payload.role}
    2. Fallback: check "auth_token" cookie
       - verifyJWT with JWT_SECRET
       - Return {token: true, role: payload.role}
    3. No token: {token: false}
    |
    v
Route rules:
    - /admin/* (except /admin/login): needs auth.token === true && role === "admin"
      -> else redirect to /admin/login
    - /admin/login + already admin: redirect to /admin
    - /login + already logged in: redirect to /dashboard or /admin
    - /dashboard: needs auth.token === true
      -> else redirect to /login
```

### 3.7 Session Validation (Client-Side)

```
Client components use useSession() from next-auth/react
    |
    v
SessionProvider wraps the app (in root layout)
    |
    v
useSession() returns {data: session, status: "loading" | "authenticated" | "unauthenticated"}
    |
    v
Components check:
    - status === "loading" -> show spinner
    - !session -> redirect to /login (useEffect)
    - session.user.role === "admin" -> show admin features
```

---

## 4. All Functions / Methods Reference

### 4.1 src/lib/nextauth.ts

#### `authOptions: NextAuthOptions`
Main NextAuth configuration object.

**Providers:**
- `GoogleProvider` - OAuth via Google
- `CredentialsProvider` - Email/password auth

**Callbacks:**

| Callback | Purpose | When Fires |
|----------|---------|------------|
| `signIn({user, account})` | Creates/updates DB user on Google login | After OAuth success |
| `jwt({token, account, user})` | Enriches JWT with DB user data (role, id) | On login + every session refresh |
| `session({session, token})` | Adds `id` and `role` to `session.user` | Whenever session is accessed |

#### `authorize(credentials)`
Credentials provider login handler.

```typescript
async authorize(credentials) {
  // 1. Validate inputs
  // 2. Check if admin email
  // 3. Admin path: create if missing, reset hash if wrong
  // 4. Normal user path: find user, bcrypt.compare password
  // 5. Return user object or null
}
```

### 4.2 src/lib/auth.ts (Custom JWT)

| Function | Signature | Purpose |
|----------|-----------|---------|
| `signJWT(payload)` | `Omit<JWTPayload, "iat" | "exp"> -> Promise<string>` | Signs a JWT with HS256, 7d expiry |
| `verifyJWT(token)` | `string -> Promise<JWTPayload \| null>` | Verifies JWT signature & expiry |
| `setAuthCookie(token)` | `string -> Promise<void>` | Sets `auth_token` HTTP-only cookie |
| `clearAuthCookie()` | `() -> Promise<void>` | Clears `auth_token` cookie (maxAge: 0) |
| `getAuthToken()` | `() -> Promise<string \| undefined>` | Reads `auth_token` from cookies |
| `getCurrentUser()` | `() -> Promise<JWTPayload \| null>` | Gets token + verifies it |

### 4.3 src/models/User.ts

#### `UserSchema.pre('save', async function)`
Mongoose pre-save hook for password hashing.

```typescript
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  if (this.password.startsWith('$2b$') || this.password.startsWith('$2a$')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
```

**Important checks:**
- Only hashes if password was modified
- Skips if already hashed (starts with `$2b$` or `$2a$`)
- Uses bcrypt with 12 salt rounds

#### `comparePassword(candidate: string)`
Instance method for bcrypt comparison.

### 4.4 middleware.ts

#### `getTokenRole(request: NextRequest)`
Determines authentication status and role from cookies.

**Priority order (CRITICAL):**
1. `next-auth.session-token` (NextAuth)
2. `auth_token` (Custom JWT fallback)

#### `middleware(request: NextRequest)`
Edge middleware for route protection.

### 4.5 API Routes

#### `POST /api/auth/signup`
```typescript
POST /api/auth/signup
Body: { name: string, email: string, password: string }
Response: { success: true, data: User } | { success: false, error: string }
```

#### `POST /api/auth/logout`
```typescript
POST /api/auth/logout
Response: { success: true }
// Side effects: clears auth_token + next-auth.session-token cookies
```

#### `GET /api/auth/me`
```typescript
GET /api/auth/me
Response: { success: true, authenticated: true, user: JWTPayload }
       | { success: false, authenticated: false } // 401
```

#### `GET /api/seed`
```typescript
GET /api/seed
// Drops googleId index, unsets null googleIds, creates admin user,
// creates sparse googleId index, seeds pricing plans
```

### 4.6 Client Hooks

#### `useSession()` (from next-auth/react)
```typescript
const { data: session, status } = useSession();
// status: "loading" | "authenticated" | "unauthenticated"
// session.user: { id, name, email, role, image }
```

#### `signIn(provider, options)`
```typescript
signIn("credentials", { email, password, redirect: false });
signIn("google", { callbackUrl: "/dashboard" });
```

#### `signOut(options)`
```typescript
signOut({ redirect: false }); // Manual redirect after
signOut({ callbackUrl: "/" }); // Auto redirect
```

---

## 5. Bugs Found & Fixes Applied

### Bug #1: /admin redirects to homepage instead of /admin/login
**Severity**: HIGH  
**File**: `middleware.ts`  
**Root Cause**: When unauthenticated user accessed `/admin`, middleware redirected to `/` instead of `/admin/login`.

**Before:**
```typescript
if (!auth.token || auth.role !== "admin") {
  return NextResponse.redirect(new URL("/", request.url));
}
```

**After:**
```typescript
if (!auth.token || auth.role !== "admin") {
  return NextResponse.redirect(new URL("/admin/login", request.url));
}
```

---

### Bug #2: Logout not clearing NextAuth session
**Severity**: HIGH  
**File**: `app/api/auth/logout/route.ts`  
**Root Cause**: Only cleared custom `auth_token` cookie, leaving `next-auth.session-token` active.

**Before:**
```typescript
export async function POST() {
  await clearAuthCookie();
  return NextResponse.json({ success: true });
}
```

**After:**
```typescript
export async function POST() {
  await clearAuthCookie(); // clears auth_token
  const cookieStore = await cookies();
  cookieStore.set("next-auth.session-token", "", {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: 0, path: "/",
  });
  return NextResponse.json({ success: true });
}
```

---

### Bug #3: Dual auth conflict - Custom JWT overriding NextAuth
**Severity**: CRITICAL  
**Files**: `middleware.ts`, `app/api/auth/me/route.ts`, `app/api/auth/signup/route.ts`  
**Root Cause**: When both `auth_token` and `next-auth.session-token` existed, the system prioritized the stale custom JWT over the active NextAuth session. This caused wrong role detection and account switching failures.

**Example scenario:**
1. User A logs in -> gets both cookies
2. User A logs out -> `next-auth.session-token` cleared but `auth_token` remains (or vice versa)
3. User B logs in -> new NextAuth session created
4. But `auth_token` still has User A's data
5. System reads `auth_token` first and thinks User A is still logged in

**Fix #1 - middleware.ts:**
Changed priority: NextAuth session checked FIRST, custom JWT as fallback.

**Fix #2 - /api/auth/me:**
Changed priority: NextAuth session checked FIRST, custom JWT as fallback.

**Fix #3 - /api/auth/signup:**
Removed custom JWT cookie setting. Signup now only creates the user. Frontend must call `signIn("credentials")` to get NextAuth session.

---

### Bug #4: Mongoose pre('save') hook double-hashing password
**Severity**: HIGH  
**File**: `src/models/User.ts`  
**Root Cause**: Original hook was `async function (next)` with `next()` calls, which Mongoose v6+ handles differently. Also no guard against re-hashing already-hashed passwords.

**Before:**
```typescript
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});
```

**After:**
```typescript
UserSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  if (this.password.startsWith('$2b$') || this.password.startsWith('$2a$')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
```

---

### Bug #5: MongoDB duplicate key error on googleId sparse index
**Severity**: MEDIUM  
**File**: `src/models/User.ts`  
**Root Cause**: `googleId` field had no default, but old documents or `findOneAndUpdate` could set `null` explicitly. Sparse unique index on `googleId: null` caused duplicate key errors.

**Before:**
```typescript
googleId: { type: String, sparse: true, default: null },
```

**After:**
```typescript
googleId: { type: String, sparse: true }, // NO default: null
```

**Plus seed route cleanup:**
```typescript
await User.updateMany({ googleId: null }, { $unset: { googleId: 1 } })
```

---

### Bug #5b: User `password` field had unnecessary `default: null`
**Severity**: LOW  
**File**: `src/models/User.ts`  
**Root Cause**: `password` field included `default: null` which was unnecessary and could interfere with Mongoose document creation logic.

**Before:**
```typescript
password: { type: String, default: null, select: false },
```

**After:**
```typescript
password: { type: String, select: false },
```

---

### Bug #6: Admin login 401 Unauthorized
**Severity**: CRITICAL  
**Files**: Multiple (`.env`, `src/lib/nextauth.ts`)  
**Root Causes:**
1. `.env` file had **duplicate `ADMIN_PASSWORD`** keys - second one overrode the first
2. Mongoose `pre('save')` hook was double-hashing the admin password
3. `findOneAndUpdate` in seed route bypassed the hook, leaving plaintext password

**Fixes:**
- Removed duplicate `ADMIN_PASSWORD` from `.env`
- Fixed pre('save') hook (Bug #4 above)
- Changed seed route to use `deleteOne + create` instead of `findOneAndUpdate`
- In `authorize()`, if hash mismatch detected, reset via `admin.save()` so pre-save hook handles hashing

---

### Bug #7: Admin logout race condition + redirect loop
**Severity**: HIGH  
**File**: `app/admin/page.tsx`  
**Root Cause**: `signOut({ callbackUrl: "/" })` tries to redirect client-side, but admin layout also has redirect logic. Race condition could cause infinite loop or redirect to wrong page.

**Before:**
```typescript
async function handleLogout() {
  await fetch("/api/auth/logout", { method: "POST" });
  await signOut({ callbackUrl: "/" }); // Race condition!
}
```

**After:**
```typescript
async function handleLogout() {
  await fetch("/api/auth/logout", { method: "POST" });
  await signOut({ redirect: false }); // No auto-redirect
  router.push("/"); // Manual redirect after everything clears
}
```

---

### Bug #8: Admin layout "Loading..." forever
**Severity**: MEDIUM  
**File**: `app/admin/layout.tsx`  
**Root Cause**: Combined check `if (status === 'loading' || !session || session.user.role !== 'admin')` meant unauthenticated users saw "Loading..." forever instead of being redirected.

**Before:**
```typescript
if (status === 'loading' || !session || session.user.role !== 'admin') {
  return <div>Loading...</div>;
}
```

**After:**
```typescript
if (status === 'loading') {
  return <div>Loading...</div>;
}
if (!session || session.user.role !== 'admin') {
  return null; // useEffect will redirect
}
```

---

### Bug #9: Navbar showing wrong CTA for admin on public site
**Severity**: LOW  
**File**: `src/components/site/Navbar.tsx`  
**Root Cause**: Admin users on public site saw a "Dashboard" button linking to `/dashboard`, but admins should access `/admin`.

**Fix**: Made `isUser` check exclude admins. Admins see "Login" button on public site (they access `/admin` separately). Normal users see "Dashboard" button.

---

### Bug #10: Dashboard redirecting to NextAuth default signin URL
**Severity**: MEDIUM  
**File**: `app/dashboard/page.tsx`  
**Root Cause**: Redirect target was `/api/auth/signin` (NextAuth default) instead of custom `/login` page.

**Before:**
```typescript
if (!session) {
  router.push('/api/auth/signin');
}
```

**After:**
```typescript
if (!session) {
  router.push('/login');
}
```

---

### Bug #11: Signup creating dual auth session
**Severity**: HIGH  
**File**: `app/api/auth/signup/route.ts` (original version)  
**Root Cause**: After creating user, signup route was also calling `signJWT()` and `setAuthCookie()`, creating a custom JWT session in parallel with NextAuth. This caused the dual-auth conflict.

**Fix**: Removed all JWT code from signup. Now only `User.create()` happens, and frontend must call `signIn("credentials")` separately.

---

### Bug #12: Admin page redundant /api/auth/me fetch conflicting with useSession
**Severity**: MEDIUM  
**File**: `app/admin/page.tsx`  
**Root Cause**: Page was making a parallel fetch to `/api/auth/me` while also using `useSession()`. These two sources could disagree, especially after logout.

**Fix**: Removed the `/api/auth/me` fetch entirely. Now only `useSession()` is the source of truth for user info.

---

## 6. Critical Architecture Issues

### Issue #1: Dual Auth System Should Be Eliminated
**Current**: Both `next-auth.session-token` and `auth_token` exist  
**Risk**: Conflicts, stale cookies, wrong role detection, logout issues  
**Recommendation**: Migrate fully to NextAuth. Remove custom JWT system:

1. Remove `src/lib/auth.ts` entirely
2. Remove all `auth_token` cookie references
3. Update `/api/auth/me` to use NextAuth's `getServerSession()`
4. Update any API routes using custom JWT to use `getServerSession()`

**Migration code for /api/auth/me:**
```typescript
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    authenticated: true,
    user: session.user,
  });
}
```

### Issue #2: middleware.ts runs on EVERY request
**Current**: Matcher catches all routes except static files  
**Risk**: Performance overhead, unnecessary JWT verification on every request  
**Mitigation**: Already applied - NextAuth check is fast (jose verification is lightweight)

### Issue #3: Admin password stored in plaintext in .env
**Current**: `ADMIN_PASSWORD` in `.env` file  
**Risk**: If `.env` is committed or leaked, admin password exposed  
**Recommendation**: After first admin creation, remove `ADMIN_PASSWORD` from `.env`. Admin login should only work via DB bcrypt hash.

### Issue #4: No rate limiting on login attempts
**Current**: No rate limiting on `/api/auth/[...nextauth]` or `/api/auth/signup`  
**Risk**: Brute force password attacks  
**Recommendation**: Add rate limiting using `rate-limiter-flexible` or Vercel Edge Config.

### Issue #5: No CSRF protection on /api/auth/signup
**Current**: Standalone signup API has no CSRF token  
**Risk**: Cross-site request forgery  
**Recommendation**: Use NextAuth's built-in CSRF or add CSRF token validation.

### Issue #6: Password field has `select: false` but some queries forget `.select("+password")`
**Current**: `password: { type: String, select: false }`  
**Risk**: If any future code queries user without `+password`, auth will fail silently  
**Mitigation**: Always use `.select("+password")` when password is needed (already done in authorize())

---

## 7. Environment Variables

Required in `.env.local`:

```bash
# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/kingdom-services

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-very-long-random-secret-key-min-32-chars

# Custom JWT (legacy - should be removed)
JWT_SECRET=your-jwt-secret-key-change-in-production

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Admin credentials
ADMIN_EMAIL=admin@kingdomcomeservices.com
ADMIN_PASSWORD=KCS@Admin2024!
```

**Important**: `NEXTAUTH_SECRET` and `JWT_SECRET` should be different and both at least 32 characters.

---

## 8. Testing Steps

### Setup
```bash
# 1. Install dependencies
npm install

# 2. Set up .env.local with all required variables

# 3. Start dev server
npm run dev

# 4. Seed database (creates admin user + fixes indexes)
# Visit: http://localhost:3000/api/seed
```

### Test 1: Admin Login
```
1. Go to http://localhost:3000/admin/login
2. Enter: admin@kingdomcomeservices.com / KCS@Admin2024!
3. Should redirect to /admin
4. Should see admin dashboard with bookings
5. Click "Sign out" -> should go to homepage
6. Try going back to /admin -> should redirect to /admin/login (not /)
```

### Test 2: User Signup + Login
```
1. Go to http://localhost:3000/login
2. Switch to "Sign Up" tab
3. Enter name, email, password
4. Click "Create Account"
5. Should auto-login and redirect to /dashboard
6. Should see "Logout" button in Navbar
7. Click Logout -> should go to homepage
8. Try /dashboard -> should redirect to /login
```

### Test 3: Account Switching
```
1. Login as User A -> /dashboard
2. Logout -> homepage
3. Login as User B (different email)
4. Should see User B's data, NOT User A's
5. Check: Navbar should show User B's name
```

### Test 4: Google OAuth
```
1. Go to http://localhost:3000/login
2. Click "Continue with Google"
3. Complete OAuth flow
4. Should redirect to /dashboard
5. User should exist in DB with googleId field
```

### Test 5: Role Separation
```
1. Login as admin -> should see /admin
2. Try to access /dashboard -> should redirect to /admin
3. Login as normal user -> should see /dashboard
4. Try to access /admin -> should redirect to /admin/login
```

### Test 6: Cookie Verification
```
1. Login as any user
2. Open DevTools -> Application -> Cookies
3. Should see: next-auth.session-token
4. Should NOT see: auth_token (if signup flow was fixed)
5. Logout -> both cookies should be cleared
```

---

## 9. Recommendations for Future

### High Priority
1. **Remove custom JWT entirely** - Use NextAuth's `getServerSession()` for all server-side auth checks
2. **Add rate limiting** - Prevent brute force on login endpoints
3. **Add proper error logging** - Use a service like Sentry for auth errors
4. **Remove ADMIN_PASSWORD from .env after first setup** - Store only hashed version in DB

### Medium Priority
5. **Add email verification** - For user signups, send verification email before allowing login
6. **Add password reset flow** - "Forgot password" functionality
7. **Add session refresh** - Token refresh before expiry for better UX
8. **Add audit logging** - Log all login/logout attempts with IP/user-agent

### Low Priority
9. **Move admin to separate subdomain** - e.g., `admin.kingdomservices.com`
10. **Add 2FA for admin** - Time-based one-time passwords for admin accounts
11. **Implement RBAC with permissions** - Instead of just `role: "admin"`, use granular permissions

---

## Appendix: Quick Reference - Auth Decision Tree

```
Incoming Request
    |
    v
Is route public (/login, /, /services)?
    | YES -> Allow
    | NO  -> Check auth
    v
Middleware: getTokenRole()
    |
    v
Cookie "next-auth.session-token" exists?
    | YES -> jwtVerify with NEXTAUTH_SECRET
    |       -> Return {token: true, role}
    | NO  -> Check "auth_token"
    |       -> verifyJWT with JWT_SECRET
    |       -> Return {token: true, role}
    | NO  -> Return {token: false}
    v
Route-specific check:
    /admin/*     -> needs role === "admin"
    /dashboard   -> needs token === true
    /login       -> redirect if already authenticated
```

---

*Document generated by deep analysis of the Kingdom Come Services codebase. All bugs listed above have been fixed in the current codebase version.*
