"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Crown, User, Bell, Shield, Mail, Smartphone, Edit3 } from "lucide-react";

export default function AdminProfilePage() {
  const { data: session } = useSession();
  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";
  const [notifications, setNotifications] = useState(true);

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-4xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Profile</h1>
              <p className="text-xs text-muted-foreground">Admin account &amp; notifications</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
              </span>
              <div className="text-right leading-tight">
                <p className="text-sm font-semibold text-foreground">{displayName}</p>
                {displayEmail && <p className="text-[10px] text-muted-foreground">{displayEmail}</p>}
              </div>
            </div>
            <Link href="/" className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">View site</Link>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1">
            <div className="rounded-2xl border border-border bg-surface p-6 text-center">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                {displayName.charAt(0)}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">{displayName}</h2>
              <p className="text-sm text-muted-foreground">{displayEmail}</p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                <Shield className="h-3 w-3" /> Administrator
              </span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <User className="h-4 w-4 text-primary" /> Account Information
              </h3>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-background p-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Email</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{displayEmail}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-background p-3">
                  <div className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-foreground">Role</span>
                  </div>
                  <span className="text-sm text-muted-foreground">Administrator</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Bell className="h-4 w-4 text-primary" /> Notifications
              </h3>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-background p-3">
                  <div className="flex items-center gap-3">
                    <Bell className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <span className="text-sm text-foreground">Booking Alerts</span>
                      <p className="text-xs text-muted-foreground">Get notified for new bookings</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNotifications((v) => !v)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${notifications ? "bg-primary" : "bg-gray-200"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${notifications ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
