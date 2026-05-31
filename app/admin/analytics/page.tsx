"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsAction, type AnalyticsSummary } from "@/lib/actions";
import { BarChart3, Crown, User, Loader2, Package, Users, CalendarClock, Percent } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-400",
  confirmed: "bg-emerald-400",
  in_progress: "bg-blue-400",
  completed: "bg-primary",
  cancelled: "bg-rose-400",
};

export default function AdminAnalyticsPage() {
  const { data: session } = useSession();
  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";

  const { data, isLoading, error } = useQuery<AnalyticsSummary>({
    queryKey: ["admin-analytics"],
    queryFn: () => getAnalyticsAction(),
    refetchInterval: 60000,
  });

  const maxStatus = Math.max(1, ...Object.values(data?.statusCounts ?? { x: 1 }));
  const maxService = Math.max(1, ...(data?.serviceCounts.map((s) => s.count) ?? [1]));

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Analytics</h1>
              <p className="text-xs text-muted-foreground">Business insights &amp; reports</p>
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
            <Loader2 className="h-4 w-4 animate-spin" /> Loading analytics...
          </div>
        )}
        {error && <p className="mt-10 text-sm text-destructive">Failed to load analytics. Please refresh.</p>}

        {data && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total Bookings" value={data.totalBookings} icon={<BarChart3 className="h-4 w-4" />} accent />
              <StatCard label="Customers" value={data.totalCustomers} icon={<Users className="h-4 w-4" />} />
              <StatCard label="Last 30 days" value={data.recentBookings} icon={<CalendarClock className="h-4 w-4" />} />
              <StatCard label="Conversion %" value={data.conversionRate} icon={<Percent className="h-4 w-4" />} />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-foreground">Bookings by Status</h2>
                <div className="mt-4 space-y-3">
                  {Object.entries(data.statusCounts).map(([status, count]) => (
                    <div key={status}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="capitalize text-muted-foreground">{status.replace("_", " ")}</span>
                        <span className="font-semibold text-foreground">{count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div className={`h-full rounded-full ${STATUS_COLORS[status] ?? "bg-muted-foreground"}`} style={{ width: `${(count / maxStatus) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
                <h2 className="text-sm font-semibold text-foreground">Popular Services</h2>
                {data.serviceCounts.length === 0 ? (
                  <p className="mt-6 text-sm text-muted-foreground">No bookings yet.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {data.serviceCounts.map((s) => (
                      <div key={s.service}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 text-muted-foreground"><Package className="h-3 w-3" /> {s.service}</span>
                          <span className="font-semibold text-foreground">{s.count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-primary/80" style={{ width: `${(s.count / maxService) * 100}%` }} />
                        </div>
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

function StatCard({ label, value, icon, accent }: { label: string; value: number; icon: React.ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm ${accent ? "border-primary/30 ring-1 ring-primary/10" : "border-border"}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">{icon}</span>
      </div>
      <div className={`mt-2 font-display text-3xl ${accent ? "text-primary" : "text-foreground"}`}>{value}</div>
    </div>
  );
}
