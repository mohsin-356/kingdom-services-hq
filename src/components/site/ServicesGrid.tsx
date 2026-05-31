"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { ScrollReveal } from "./ScrollReveal";
import { SERVICES } from "@/lib/services";

export function ServicesGrid() {
  return (
    <section
      className="relative overflow-hidden px-6 py-24 md:px-10"
      style={{
        background: "linear-gradient(135deg, #e8f0fe 0%, #f5f8ff 100%)",
      }}
    >
      <div className="relative mx-auto max-w-7xl">
        <ScrollReveal>
          <SectionHeader
            eyebrow="Our Services"
            title="Everything You Need to"
            italic="Clear, Move & Haul"
            subtitle="Professional crew, proper equipment, fair prices. Serving Jackson MS and up to 130 miles around."
          />
        </ScrollReveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => {
            const Icon = s.icon;
            const num = String(i + 1).padStart(2, "0");
            return (
              <ScrollReveal key={s.slug} delay={i * 0.07}>
                <div
                  className={`group relative flex h-full flex-col rounded-2xl p-6 ${
                    s.isHazardous
                      ? "border border-red-200 bg-red-50/80"
                      : "border border-[#e4e9f5] bg-white"
                  }`}
                >
                  {/* Decorative step number */}
                  <span
                    className={`absolute top-4 right-[18px] text-4xl font-bold tracking-tight ${
                      s.isHazardous ? "text-red-200" : "text-[#dce6fb]"
                    }`}
                  >
                    {num}
                  </span>

                  {/* Icon box */}
                  <div
                    className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] ${
                      s.isHazardous ? "bg-red-500" : "bg-[#2e5de8]"
                    }`}
                  >
                    <Icon className="h-[22px] w-[22px] text-white" />
                  </div>

                  <h3
                    className={`mt-4 text-[15px] font-bold ${
                      s.isHazardous ? "text-red-700" : "text-[#0f1f5c]"
                    }`}
                  >
                    {s.title}
                  </h3>

                  {s.isHazardous && (
                    <span className="mt-1 inline-block w-fit rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-600">
                      ⚠️ Hazmat
                    </span>
                  )}

                  <p
                    className={`mt-2 text-[13px] leading-relaxed ${
                      s.isHazardous ? "text-red-600/80" : "text-[#6b7a9d]"
                    }`}
                  >
                    {s.short}
                  </p>

                  <Link
                    href="/services"
                    className={`mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold no-underline transition-all duration-300 hover:underline group-hover:gap-3 ${
                      s.isHazardous ? "text-red-600" : "text-[#2e5de8]"
                    }`}
                  >
                    Learn more{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
