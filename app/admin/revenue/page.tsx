"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getRevenueAction, type RevenueSummary } from "@/lib/actions";
import { DollarSign, Crown, User, Loader2, TrendingUp, Clock, CheckCircle2, Package } from "lucide-react";

function money(n: number) {
  return "$" + n.toLocaleString("en-US");
}

function monthLabel(key: string) {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1).toLocaleString("en-US", { month: "short", year: "2-digit" });
}

export default function AdminRevenuePage() {
  const { data: session } = useSession();
  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";

  const { data, isLoading, error } = useQuery<RevenueSummary>({
    queryKey: ["admin-revenue"],
    queryFn: () => getRevenueAction(),
    refetchInterval: 60000,
  });

  const maxMonth = Math.max(1, ...(data?.byMonth.map((m) => m.revenue) ?? [1]));

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Revenue</h1>
              <p className="text-xs text-muted-foreground">Track earnings &amp; payouts</p>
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

        {isLoading && (
          <div className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading revenue...
          </div>
        )}
        {error && <p className="mt-10 text-sm text-destructive">Failed to load revenue. Please refresh.</p>}

        {data && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total Revenue" value={money(data.totalRevenue)} icon={<DollarSign className="h-4 w-4" />} accent />
              <StatCard label="Completed" value={money(data.completedRevenue)} icon={<CheckCircle2 className="h-4 w-4" />} />
              <StatCard label="Pending (est.)" value={money(data.pendingRevenue)} icon={<Clock className="h-4 w-4" />} />
              <StatCard label="Avg Ticket" value={money(data.avgTicket)} icon={<TrendingUp className="h-4 w-4" />} />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-foreground">Revenue (last 6 months)</h2>
                {data.byMonth.length === 0 ? (
                  <p className="mt-6 text-sm text-muted-foreground">No completed bookings yet.</p>
                ) : (
                  <div className="mt-6 flex h-48 items-end justify-between gap-3">
                    {data.byMonth.map((m) => (
                      <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                        <span className="text-[10px] font-semibold text-muted-foreground">{money(m.revenue)}</span>
                        <div className="w-full rounded-t-lg bg-primary/80 transition-all" style={{ height: `${Math.max(4, (m.revenue / maxMonth) * 150)}px` }} />
                        <span className="text-[10px] text-muted-foreground">{monthLabel(m.month)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-foreground">Revenue by Service</h2>
                {data.byService.length === 0 ? (
                  <p className="mt-6 text-sm text-muted-foreground">No completed bookings yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.byService.map((s) => (
                      <div key={s.service} className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-3">
                        <span className="flex items-center gap-2 text-sm text-foreground"><Package className="h-3.5 w-3.5 text-primary" /> {s.service}</span>
                        <span className="text-sm font-semibold text-foreground">{money(s.revenue)} <span className="text-xs font-normal text-muted-foreground">({s.count})</span></span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function StatCard({ label, value, icon, accent }: { label: string; value: string; icon: React.ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm ${accent ? "border-primary/30 ring-1 ring-primary/10" : "border-border"}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      </div>
      <div className={`mt-2 font-display text-2xl ${accent ? "text-primary" : "text-foreground"}`}>{value}</div>
    </div>
  );
}
