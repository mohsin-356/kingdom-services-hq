"use server";

import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextauth";
import connectDB from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { User } from "@/models/User";
import crypto from "crypto";

export interface BookingRow {
  id: string;
  customer_name: string;
  phone: string;
  email?: string;
  service_type: string;
  address: string;
  preferred_date?: string;
  time_slot?: string;
  notes?: string;
  status: string;
  booking_ref: string;
  distance_mi?: number;
  price_estimate?: number;
  created_at: string;
  updated_at: string;
}

function generateRef(): string {
  return 'KCS-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

const BookingSchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  service_type: z.string().min(2).max(50),
  address: z.string().trim().min(4).max(255),
  preferred_date: z.string().optional().nullable(),
  time_slot: z.string().optional().nullable(),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

export async function submitBookingAction(input: unknown): Promise<{ booking_ref: string; isNewUser?: boolean }> {
  const data = BookingSchema.parse(input);

  const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || ""}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer_name: data.customer_name,
      phone: data.phone,
      email: data.email || "",
      service_type: data.service_type,
      address: data.address,
      preferred_date: data.preferred_date || "",
      time_slot: data.time_slot || "",
      notes: data.notes || "",
    }),
  });

  const result = await res.json();

  if (!result.success && !result.booking) {
    console.error("[booking] insert failed", result.error);
    throw new Error("We couldn't save your request. Please call us instead.");
  }

  return { 
    booking_ref: result.booking.booking_ref,
    isNewUser: result.isNewUser 
  };
}

export async function getBookingsAction(): Promise<BookingRow[]> {
  await connectDB();
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    throw new Error("Unauthorized");
  }

  let query: any = {};

  if (session.user.role === 'admin') {
    // Admin sees all bookings
  } else {
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return [];
    }
    query.user_id = user._id;
  }

  const bookings = await Booking.find(query).sort({ created_at: -1 }).lean();

  return bookings.map((b: any) => ({
    id: b._id.toString(),
    customer_name: b.customer_name,
    phone: b.phone,
    email: b.email || undefined,
    service_type: b.service_type,
    address: b.address,
    preferred_date: b.preferred_date || undefined,
    time_slot: b.time_slot || undefined,
    notes: b.notes || undefined,
    status: b.status,
    booking_ref: b.booking_ref,
    distance_mi: b.distance_mi || undefined,
    price_estimate: b.price_estimate || undefined,
    created_at: b.created_at ? new Date(b.created_at).toISOString() : '',
    updated_at: b.updated_at ? new Date(b.updated_at).toISOString() : '',
  }));
}

export async function updateBookingStatusAction(input: unknown): Promise<{ success: boolean }> {
  const { id, status } = z.object({
    id: z.string().min(1),
    status: z.string().min(1),
  }).parse(input);

  await connectDB();
  const session = await getServerSession(authOptions);
  if (!session || !session.user || session.user.role !== 'admin') {
    throw new Error("Unauthorized");
  }

  const result = await Booking.updateOne(
    { _id: id },
    { $set: { status } }
  );

  if (result.matchedCount === 0) {
    throw new Error("Booking not found.");
  }

  return { success: true };
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || session.user.role !== 'admin') {
    throw new Error("Unauthorized");
  }
  return session;
}

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone?: string;
  total_bookings: number;
  completed_bookings: number;
  pending_bookings: number;
  joined_at: string;
}

export async function getCustomersAction(): Promise<CustomerRow[]> {
  await connectDB();
  await requireAdmin();

  const users = await User.find({ role: 'user' }).sort({ created_at: -1 }).lean();

  // Compute live booking counts so figures stay accurate even if cached
  // counters on the user document drift.
  const rows = await Promise.all(
    users.map(async (u: any) => {
      const [total, completed, pending] = await Promise.all([
        Booking.countDocuments({ user_id: u._id }),
        Booking.countDocuments({ user_id: u._id, status: 'completed' }),
        Booking.countDocuments({ user_id: u._id, status: 'pending' }),
      ]);
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        phone: u.phone || undefined,
        total_bookings: total,
        completed_bookings: completed,
        pending_bookings: pending,
        joined_at: u.created_at ? new Date(u.created_at).toISOString() : '',
      };
    })
  );

  return rows;
}

export interface RevenueSummary {
  totalRevenue: number;
  completedRevenue: number;
  pendingRevenue: number;
  completedCount: number;
  avgTicket: number;
  byService: { service: string; revenue: number; count: number }[];
  byMonth: { month: string; revenue: number }[];
}

export async function getRevenueAction(): Promise<RevenueSummary> {
  await connectDB();
  await requireAdmin();

  const bookings = await Booking.find({}).lean();

  let completedRevenue = 0;
  let pendingRevenue = 0;
  let completedCount = 0;
  const serviceMap = new Map<string, { revenue: number; count: number }>();
  const monthMap = new Map<string, number>();

  for (const b of bookings as any[]) {
    const price = Number(b.price_estimate) || 0;
    if (b.status === 'completed') {
      completedRevenue += price;
      completedCount += 1;
      const svc = serviceMap.get(b.service_type) || { revenue: 0, count: 0 };
      svc.revenue += price;
      svc.count += 1;
      serviceMap.set(b.service_type, svc);

      const d = b.created_at ? new Date(b.created_at) : new Date();
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthMap.set(key, (monthMap.get(key) || 0) + price);
    } else if (b.status !== 'cancelled') {
      pendingRevenue += price;
    }
  }

  const byService = Array.from(serviceMap.entries())
    .map(([service, v]) => ({ service, revenue: v.revenue, count: v.count }))
    .sort((a, b) => b.revenue - a.revenue);

  const byMonth = Array.from(monthMap.entries())
    .map(([month, revenue]) => ({ month, revenue }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  return {
    totalRevenue: completedRevenue + pendingRevenue,
    completedRevenue,
    pendingRevenue,
    completedCount,
    avgTicket: completedCount > 0 ? Math.round(completedRevenue / completedCount) : 0,
    byService,
    byMonth,
  };
}

export interface AnalyticsSummary {
  totalBookings: number;
  totalCustomers: number;
  statusCounts: Record<string, number>;
  serviceCounts: { service: string; count: number }[];
  recentBookings: number;
  conversionRate: number;
}

export async function getAnalyticsAction(): Promise<AnalyticsSummary> {
  await connectDB();
  await requireAdmin();

  const [bookings, totalCustomers] = await Promise.all([
    Booking.find({}).lean(),
    User.countDocuments({ role: 'user' }),
  ]);

  const statusCounts: Record<string, number> = {
    pending: 0, confirmed: 0, in_progress: 0, completed: 0, cancelled: 0,
  };
  const serviceMap = new Map<string, number>();
  const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
  let recentBookings = 0;

  for (const b of bookings as any[]) {
    if (statusCounts[b.status] !== undefined) statusCounts[b.status] += 1;
    serviceMap.set(b.service_type, (serviceMap.get(b.service_type) || 0) + 1);
    const created = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (created >= since) recentBookings += 1;
  }

  const serviceCounts = Array.from(serviceMap.entries())
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count);

  const total = bookings.length;
  const conversionRate = total > 0 ? Math.round((statusCounts.completed / total) * 100) : 0;

  return {
    totalBookings: total,
    totalCustomers,
    statusCounts,
    serviceCounts,
    recentBookings,
    conversionRate,
  };
}
