"use client";

import Link from "next/link";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SectionHeader } from "./SectionHeader";
import { ScrollReveal } from "./ScrollReveal";
import { MagicCard } from "./MagicCard";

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

async function fetchPlans(): Promise<PricingPlan[]> {
  const res = await fetch("/api/pricing");
  const data = await res.json();
  return data.plans || [];
}

function PlanCard({ plan, index }: { plan: PricingPlan; index: number }) {
  const isFeatured = plan.variant === 'featured' || plan.is_featured;
  const isDanger = plan.variant === 'danger';

  const priceText = plan.price_display
    ? plan.price_display
    : plan.max_price
    ? `$${plan.base_price} – $${plan.max_price}`
    : `$${plan.base_price}`;

  return (
    <ScrollReveal delay={index * 0.08}>
      <MagicCard
        className={`group relative overflow-hidden rounded-[2.5rem] p-8 h-full ${
          isDanger
            ? "border border-red-200 bg-red-50/80 shadow-sm"
            : isFeatured
            ? "text-white shadow-xl shadow-primary/10"
            : "border border-border bg-surface shadow-sm"
        }`}
        style={
          isFeatured
            ? {
                background:
                  "linear-gradient(135deg, oklch(0.22 0.09 265), oklch(0.15 0.06 265))",
              }
            : undefined
        }
        glowColor={isFeatured ? "100, 180, 255" : undefined}
      >
        {isFeatured && (
          <>
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/40 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
          </>
        )}

        <span
          className={`relative inline-block rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
            isFeatured
              ? "bg-white/15 ring-1 ring-white/20"
              : isDanger
              ? "bg-red-100 text-red-600"
              : "bg-primary-light text-primary"
          }`}
        >
          {isDanger && <AlertTriangle className="mr-1 inline h-3 w-3" />}
          {plan.badge || (isDanger ? "Hazmat" : isFeatured ? "Most popular" : "Flat rate")}
        </span>
        <h3
          className={`font-display relative mt-4 text-xl ${
            isFeatured ? "text-white" : isDanger ? "text-red-700" : "text-foreground"
          }`}
        >
          {plan.name}
        </h3>
        <div className="relative mt-3 flex items-baseline gap-2">
          <span
            className={`font-display text-4xl ${
              isFeatured ? "text-white" : isDanger ? "text-red-600" : "text-primary"
            }`}
          >
            {priceText}
          </span>
          {plan.unit && (
            <span
              className={`text-sm ${
                isFeatured ? "text-white/60" : isDanger ? "text-red-500/70" : "text-muted-foreground"
              }`}
            >
              {plan.unit}
            </span>
          )}
        </div>
        <p
          className={`mt-1 text-xs ${
            isFeatured ? "text-white/70" : isDanger ? "text-red-600/80" : "text-muted-foreground"
          }`}
        >
          {plan.note || plan.description}
        </p>
        <ul className="relative mt-5 space-y-2 text-sm">
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isFeatured
                    ? "text-accent-glow"
                    : isDanger
                    ? "text-red-400"
                    : "text-primary"
                }`}
              />
              <span
                className={
                  isFeatured
                    ? "text-white/90"
                    : isDanger
                    ? "text-red-700/90"
                    : "text-muted-foreground"
                }
              >
                {f}
              </span>
            </li>
          ))}
        </ul>
        <Link
          href="/booking"
          className={`relative mt-6 inline-flex w-full items-center justify-center rounded-full py-3 text-sm font-semibold transition-all ${
            isFeatured
              ? "bg-white text-primary shadow-lg shadow-black/10 hover:bg-white/90"
              : isDanger
              ? "bg-red-600 text-white shadow-lg shadow-red-200 hover:bg-red-700"
              : "bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary-dark"
          }`}
        >
          Book now
        </Link>
      </MagicCard>
    </ScrollReveal>
  );
}

export function PricingTeaser() {
  const { data: plans, isLoading } = useQuery<PricingPlan[]>({
    queryKey: ["pricing-plans-public"],
    queryFn: fetchPlans,
  });

  return (
    <section className="relative overflow-hidden px-6 py-24 md:px-10">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-accent/5 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <ScrollReveal>
          <SectionHeader
            eyebrow="Pricing"
            title="Clear pricing,"
            italic="no surprises"
            subtitle="All pricing is negotiable depending on project scope. Send us photos for a fast, accurate estimate."
          />
        </ScrollReveal>

        {isLoading && (
          <div className="mt-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading pricing...
          </div>
        )}

        {!isLoading && (!plans || plans.length === 0) && (
          <div className="mt-12 text-center text-sm text-muted-foreground">
            No pricing plans available at the moment.
          </div>
        )}

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {plans?.map((plan, i) => (
            <PlanCard key={plan._id} plan={plan} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
