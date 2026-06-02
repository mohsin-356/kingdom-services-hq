import NextAuth, { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import { User } from "@/models/User";

declare module "next-auth" {
  interface User {
    role?: string;
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: string;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.error("[Auth] Missing email or password in credentials");
            return null;
          }

          const email = credentials.email.trim().toLowerCase();
          const typedPassword = credentials.password.trim();
          const adminEmail = (
            process.env.ADMIN_EMAIL || "admin@kingdomcomeservices.com"
          ).toLowerCase().trim();
          const adminPassword = (
            process.env.ADMIN_PASSWORD || "KCS@Admin2024!"
          ).trim();

          console.log("[Auth] Login attempt:", { email, isAdminEmail: email === adminEmail });
          console.log("[Auth] Env ADMIN_EMAIL:", process.env.ADMIN_EMAIL ? "set" : "not set (using fallback)");
          console.log("[Auth] Env ADMIN_PASSWORD:", process.env.ADMIN_PASSWORD ? "set (len=" + process.env.ADMIN_PASSWORD.length + ")" : "not set (using fallback)");

          await connectDB();

          // ─── ADMIN PATH ────────────────────────────────────────────
          if (email === adminEmail) {
            console.log("[Auth] Admin path matched for email:", email);
            if (typedPassword !== adminPassword) {
              console.error("[Auth] Admin plain-text password mismatch. Typed len:", typedPassword.length, "Env len:", adminPassword.length);
              return null;
            }

            let admin = await User.findOne({ email }).select("+password");
            console.log("[Auth] Admin DB lookup:", admin ? "found (id=" + admin._id + ")" : "not found");

            if (!admin) {
              console.log("[Auth] Creating new admin user in DB...");
              await User.create({
                name: "Admin",
                email,
                password: adminPassword,
                role: "admin",
              });
              admin = await User.findOne({ email }).select("+password");
              console.log("[Auth] Admin created and refetched:", admin ? "success" : "failed");
            } else {
              const hashOk = admin.password
                ? await bcrypt.compare(typedPassword, admin.password)
                : false;
              console.log("[Auth] Admin bcrypt.compare result:", hashOk, "DB has password:", !!admin.password);
              if (!hashOk) {
                console.log("[Auth] Hash mismatch — rehashing admin password...");
                await User.updateOne(
                  { _id: admin._id },
                  { $set: { password: await bcrypt.hash(adminPassword, 12) } }
                );
                admin = await User.findOne({ email }).select("+password");
                console.log("[Auth] Admin password rehashed and refetched");
              }
            }

            if (!admin) {
              console.error("[Auth] Admin user is null after create/update");
              return null;
            }

            console.log("[Auth] Admin login SUCCESS for:", email);
            return {
              id: admin._id.toString(),
              name: admin.name,
              email: admin.email,
              role: "admin",
            };
          }

          // ─── NORMAL USER PATH ──────────────────────────────────────
          const user = await User.findOne({ email }).select("+password");

          if (!user || !user.password) return null;

          const isValid = await bcrypt.compare(typedPassword, user.password);
          if (!isValid) return null;

          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image,
          };
        } catch (err) {
          console.error("[Auth] authorize() error:", err);
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await connectDB();
          const existing = await User.findOne({ email: user.email });
          if (!existing) {
            await User.create({
              name: user.name,
              email: user.email,
              googleId: user.id,
              image: user.image,
              role: "user",
            });
          } else if (!existing.googleId) {
            await User.updateOne(
              { _id: existing._id },
              { $set: { googleId: user.id } }
            );
          }
          return true;
        } catch {
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      if (account?.provider === "google") {
        await connectDB();
        const dbUser = await User.findOne({ email: token.email });
        if (dbUser) {
          token.role = dbUser.role;
          token.id = dbUser._id.toString();
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      if (token.role && session.user) {
        session.user.role = token.role as string;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export const handlers = { GET: handler, POST: handler };
export { handler as GET, handler as POST };
