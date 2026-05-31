"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getCustomersAction, type CustomerRow } from "@/lib/actions";
import { Users, Crown, User, Loader2, Search, X, Mail, PhoneCall } from "lucide-react";

export default function AdminCustomersPage() {
  const { data: session } = useSession();
  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";
  const [search, setSearch] = useState("");

  const { data: customers, isLoading, error } = useQuery<CustomerRow[]>({
    queryKey: ["admin-customers"],
    queryFn: () => getCustomersAction(),
    refetchInterval: 60000,
  });

  const filtered = (customers ?? []).filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone || "").includes(search)
    );
  });

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Customers</h1>
              <p className="text-xs text-muted-foreground">Manage registered clients</p>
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

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Customers" value={customers?.length ?? 0} icon={<Users className="h-4 w-4" />} />
          <StatCard label="With Bookings" value={(customers ?? []).filter((c) => c.total_bookings > 0).length} icon={<PhoneCall className="h-4 w-4" />} />
          <StatCard label="Repeat Clients" value={(customers ?? []).filter((c) => c.total_bookings > 1).length} icon={<User className="h-4 w-4" />} />
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-foreground">All Customers</h2>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="w-full rounded-full border border-border bg-background py-2 pr-3 pl-8 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-64" />
            {search && (
              <button onClick={() => setSearch("")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {isLoading && (
          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading customers...
          </div>
        )}
        {error && <p className="mt-6 text-sm text-destructive">Failed to load customers. Please refresh.</p>}
        {!isLoading && !error && filtered.length === 0 && (
          <div className="mt-10 flex items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-16">
            <div className="text-center">
              <Users className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">{search ? "No customers match your search." : "No customers yet."}</p>
            </div>
          </div>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 text-center font-semibold">Total</th>
                  <th className="px-4 py-3 text-center font-semibold">Completed</th>
                  <th className="px-4 py-3 text-center font-semibold">Pending</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((c) => (
                  <tr key={c.id} className="transition hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{c.name.charAt(0).toUpperCase()}</span>
                        <span className="font-semibold text-foreground">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1 text-xs"><Mail className="h-3 w-3" /> {c.email}</span>
                        {c.phone && <span className="flex items-center gap-1 text-xs"><PhoneCall className="h-3 w-3" /> {c.phone}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-foreground">{c.total_bookings}</td>
                    <td className="px-4 py-3 text-center text-emerald-600">{c.completed_bookings}</td>
                    <td className="px-4 py-3 text-center text-amber-600">{c.pending_bookings}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{c.joined_at ? new Date(c.joined_at).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      </div>
      <div className="mt-2 font-display text-3xl text-foreground">{value}</div>
    </div>
  );
}
