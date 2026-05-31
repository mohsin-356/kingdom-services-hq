"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tag, Crown, User, Plus, Trash2, Pencil, Loader2,
  Check, X, AlertTriangle, Eye, EyeOff, GripVertical
} from "lucide-react";

/* ─── Types ─── */
interface PricingPlan {
  _id: string;
  name: string;
  description: string;
  base_price: number;
  max_price?: number;
  price_display?: string;
  unit: string;
  note: string;
  badge: string;
  variant: 'default' | 'featured' | 'danger';
  is_featured: boolean;
  is_active: boolean;
  features: string[];
  service_type: string;
  order: number;
}

/* ─── API Helpers ─── */
async function fetchPlans(): Promise<PricingPlan[]> {
  const res = await fetch("/api/pricing?all=true");
  const data = await res.json();
  return data.plans || [];
}

/* ─── Form State Helpers ─── */
function emptyPlan(): Omit<PricingPlan, '_id'> {
  return {
    name: "",
    description: "",
    base_price: 0,
    max_price: undefined,
    price_display: "",
    unit: "flat",
    note: "",
    badge: "",
    variant: "default",
    is_featured: false,
    is_active: true,
    features: [""],
    service_type: "",
    order: 0,
  };
}

/* ─── Variant Badge ─── */
function VariantBadge({ variant }: { variant: string }) {
  const styles: Record<string, string> = {
    default: "bg-primary-light text-primary",
    featured: "bg-primary text-primary-foreground",
    danger: "bg-red-100 text-red-600",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${styles[variant] || styles.default}`}>
      {variant}
    </span>
  );
}

/* ─── Plan Form Modal ─── */
function PlanFormModal({
  plan,
  onClose,
  onSave,
  isPending,
}: {
  plan: PricingPlan | null;
  onClose: () => void;
  onSave: (data: any) => void;
  isPending: boolean;
}) {
  const isEdit = !!plan?._id;
  const [form, setForm] = useState<PricingPlan>(
    plan ?? (emptyPlan() as PricingPlan)
  );

  const update = useCallback(<K extends keyof PricingPlan>(key: K, value: PricingPlan[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateFeature = useCallback((idx: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.features];
      next[idx] = value;
      return { ...prev, features: next };
    });
  }, []);

  const addFeature = useCallback(() => {
    setForm((prev) => ({ ...prev, features: [...prev.features, ""] }));
  }, []);

  const removeFeature = useCallback((idx: number) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  }, []);

  const handleSubmit = useCallback(() => {
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      base_price: Number(form.base_price),
      max_price: form.max_price !== undefined && form.max_price !== null ? Number(form.max_price) : null,
      price_display: form.price_display?.trim() || "",
      unit: form.unit.trim() || "flat",
      note: form.note.trim(),
      badge: form.badge.trim(),
      variant: form.variant,
      is_featured: form.is_featured,
      is_active: form.is_active,
      features: form.features.filter((f) => f.trim()),
      service_type: form.service_type.trim(),
      order: Number(form.order),
    };
    onSave(payload);
  }, [form, onSave]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">
            {isEdit ? "Edit Plan" : "Add Pricing Plan"}
          </h3>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Plan Name *</label>
            <input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Moving Help"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Service Type *</label>
            <input
              value={form.service_type}
              onChange={(e) => update("service_type", e.target.value)}
              placeholder="e.g. moving"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Display Price (optional)</label>
            <input
              value={form.price_display || ""}
              onChange={(e) => update("price_display", e.target.value)}
              placeholder="e.g. $400 – $450"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Base Price *</label>
            <input
              type="number"
              value={form.base_price}
              onChange={(e) => update("base_price", Number(e.target.value))}
              placeholder="250"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Max Price (optional)</label>
            <input
              type="number"
              value={form.max_price ?? ""}
              onChange={(e) => update("max_price", e.target.value ? Number(e.target.value) : undefined)}
              placeholder="300"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Unit</label>
            <input
              value={form.unit}
              onChange={(e) => update("unit", e.target.value)}
              placeholder="e.g. /hr per worker"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Badge</label>
            <input
              value={form.badge}
              onChange={(e) => update("badge", e.target.value)}
              placeholder="e.g. Most popular"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Variant</label>
            <select
              value={form.variant}
              onChange={(e) => update("variant", e.target.value as any)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="default">Default</option>
              <option value="featured">Featured</option>
              <option value="danger">Danger</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => update("order", Number(e.target.value))}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Note</label>
            <input
              value={form.note}
              onChange={(e) => update("note", e.target.value)}
              placeholder="e.g. 3hr minimum · $200 min charge"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Description</label>
            <input
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => update("is_featured", e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary"
                />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => update("is_active", e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary"
                />
                Active
              </label>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Features</label>
            <div className="space-y-2">
              {form.features.map((feat, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    value={feat}
                    onChange={(e) => updateFeature(idx, e.target.value)}
                    placeholder={`Feature ${idx + 1}`}
                    className="flex-1 rounded-xl border border-border bg-background px-4 py-2 text-sm text-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    onClick={() => removeFeature(idx)}
                    disabled={form.features.length <= 1}
                    className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={addFeature}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5"
              >
                <Plus className="h-3.5 w-3.5" /> Add feature
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={isPending || !form.name.trim() || !form.service_type.trim()}
            className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : isEdit ? "Save Changes" : "Create Plan"}
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Delete Confirm ─── */
function DeleteDialog({
  planName,
  onCancel,
  onConfirm,
  isPending,
}: {
  planName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isPending: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-6 w-6 text-destructive" />
        </div>
        <h3 className="mt-4 text-center text-lg font-semibold text-foreground">Delete Plan?</h3>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          &ldquo;{planName}&rdquo; will be permanently removed.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-border bg-surface py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 rounded-xl bg-destructive py-2.5 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Delete"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ─── Plan Card (Admin View) ─── */
function PlanCard({
  plan,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  plan: PricingPlan;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}) {
  const priceText = plan.price_display
    ? plan.price_display
    : plan.max_price
    ? `$${plan.base_price} – $${plan.max_price}`
    : `$${plan.base_price}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative rounded-2xl border p-5 transition ${
        plan.is_active ? "border-border bg-white" : "border-border/60 bg-muted/20 opacity-70"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {plan.badge && (
            <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
              {plan.badge}
            </span>
          )}
          <VariantBadge variant={plan.variant} />
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleActive}
            title={plan.is_active ? "Deactivate" : "Activate"}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted"
          >
            {plan.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            onClick={onEdit}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-primary/10 hover:text-primary"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-base font-semibold text-foreground">{plan.name}</h3>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-display text-2xl text-primary">{priceText}</span>
        {plan.unit && <span className="text-xs text-muted-foreground">{plan.unit}</span>}
      </div>
      {plan.note && <p className="mt-1 text-xs text-muted-foreground">{plan.note}</p>}

      <ul className="mt-3 space-y-1">
        {plan.features.slice(0, 4).map((f) => (
          <li key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Check className="h-3 w-3 shrink-0 text-primary" />
            {f}
          </li>
        ))}
        {plan.features.length > 4 && (
          <li className="text-xs text-muted-foreground/70">+{plan.features.length - 4} more</li>
        )}
      </ul>

      <div className="mt-3 flex items-center gap-3 text-[10px] text-muted-foreground">
        <span>Order: {plan.order}</span>
        <span>Type: {plan.service_type}</span>
      </div>
    </motion.div>
  );
}

/* ─── Main Page ─── */
export default function AdminPricingPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [formPlan, setFormPlan] = useState<PricingPlan | null>(null);
  const [deletePlan, setDeletePlan] = useState<PricingPlan | null>(null);

  const displayName = session?.user?.name || "Admin";
  const displayEmail = (session?.user?.email as string) || "";

  const { data: plans, isLoading } = useQuery<PricingPlan[]>({
    queryKey: ["pricing-plans"],
    queryFn: fetchPlans,
  });

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await fetch("/api/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create plan");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-plans"] });
      setFormPlan(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await fetch(`/api/pricing/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to update plan");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-plans"] });
      setFormPlan(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/pricing/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete plan");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-plans"] });
      setDeletePlan(null);
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const res = await fetch(`/api/pricing/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active }),
      });
      if (!res.ok) throw new Error("Failed to toggle plan");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pricing-plans"] });
    },
  });

  const handleSave = useCallback(
    (payload: any) => {
      if (formPlan?._id) {
        updateMutation.mutate({ id: formPlan._id, payload });
      } else {
        createMutation.mutate(payload);
      }
    },
    [formPlan, createMutation, updateMutation]
  );

  const activeCount = plans?.filter((p) => p.is_active).length ?? 0;
  const totalCount = plans?.length ?? 0;

  return (
    <section className="relative min-h-screen overflow-hidden bg-white px-6 py-10 md:px-10">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
              <Crown className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl text-foreground">Pricing</h1>
              <p className="text-xs text-muted-foreground">Manage service packages</p>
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

        {/* Stats */}
        <div className="mt-8 flex gap-3">
          <div className="rounded-xl border border-border bg-muted/20 px-4 py-2.5">
            <p className="text-xs text-muted-foreground">Active plans</p>
            <p className="text-lg font-semibold text-foreground">{activeCount}</p>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 px-4 py-2.5">
            <p className="text-xs text-muted-foreground">Total plans</p>
            <p className="text-lg font-semibold text-foreground">{totalCount}</p>
          </div>
        </div>

        {/* Add Button */}
        <div className="mt-6">
          <button
            onClick={() => setFormPlan({ ...emptyPlan(), _id: "" } as PricingPlan)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> Add Pricing Plan
          </button>
        </div>

        {/* Plans Grid */}
        <div className="mt-6">
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading plans...
            </div>
          )}
          {!isLoading && (!plans || plans.length === 0) && (
            <div className="rounded-2xl border border-dashed border-border bg-muted/30 py-20 text-center">
              <Tag className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">No pricing plans yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">Add your first pricing plan to get started.</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {plans?.map((plan) => (
                <PlanCard
                  key={plan._id}
                  plan={plan}
                  onEdit={() => setFormPlan(plan)}
                  onDelete={() => setDeletePlan(plan)}
                  onToggleActive={() => toggleActiveMutation.mutate({ id: plan._id, is_active: !plan.is_active })}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {formPlan && (
          <PlanFormModal
            plan={formPlan._id ? formPlan : null}
            onClose={() => setFormPlan(null)}
            onSave={handleSave}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletePlan && (
          <DeleteDialog
            planName={deletePlan.name}
            onCancel={() => setDeletePlan(null)}
            onConfirm={() => deleteMutation.mutate(deletePlan._id)}
            isPending={deleteMutation.isPending}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
