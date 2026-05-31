"use client";

import { motion } from "framer-motion";
import { Camera, PhoneCall, CheckCircle } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { ScrollReveal } from "./ScrollReveal";
import { MagicCard } from "./MagicCard";

const STEPS = [
  {
    n: "01",
    icon: Camera,
    title: "Send Photos First",
    desc: "For accurate estimates, send photos of your job via our booking form.",
  },
  {
    n: "02",
    icon: PhoneCall,
    title: "Get Your Quote",
    desc: "We review your photos and give you a firm, fair estimate fast.",
  },
  {
    n: "03",
    icon: CheckCircle,
    title: "We Handle the Rest",
    desc: "Crew arrives on time, completes the job, and leaves your space spotless.",
  },
];

export function Process() {
  return (
    <section className="relative overflow-hidden px-6 py-24 md:px-10">
      <div className="pointer-events-none absolute -top-20 right-0 h-[400px] w-[400px] rounded-full bg-primary/4 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-0 h-[400px] w-[400px] rounded-full bg-accent/4 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <ScrollReveal>
          <SectionHeader
            eyebrow="How it works"
            title="3 Simple Steps to a"
            italic="Cleaner Space"
          />
        </ScrollReveal>

        <div className="relative mt-16 grid gap-8 md:grid-cols-3">
          {/* Animated connecting line */}
          <div className="absolute top-12 left-[15%] right-[15%] hidden lg:block">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-px w-full origin-left bg-gradient-to-r from-transparent via-primary/40 to-transparent"
            />
          </div>

          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <ScrollReveal key={s.n} delay={i * 0.12}>
                <MagicCard className="group relative h-full rounded-3xl border border-border bg-surface p-8 shadow-sm">
                  {/* Step number watermark */}
                  <span className="font-display absolute -top-1 right-5 text-7xl leading-none text-primary/8 transition-colors group-hover:text-primary/12">
                    {s.n}
                  </span>

                  {/* Icon */}
                  <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-6 w-6" />
                  </span>

                  <h3 className="font-display mt-6 text-2xl text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {s.desc}
                  </p>
                </MagicCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
