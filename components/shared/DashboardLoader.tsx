"use client";

import { Coffee } from "lucide-react";
import { useEffect } from "react";

export function DashboardLoader() {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading the dashboard"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-brand-forest-deep text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[28rem] w-[28rem] rounded-full bg-brand-forest-soft/70 blur-3xl"
      />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-brand-gold/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-full border border-dashed border-brand-gold/35 motion-safe:animate-[spin_18s_linear_infinite] motion-reduce:animate-none"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-gold text-brand-forest shadow-[0_0_45px_rgba(223,189,120,0.22)]">
            <Coffee className="h-8 w-8" strokeWidth={1.7} />
          </span>
          <span
            aria-hidden="true"
            className="absolute right-1 top-3 h-2.5 w-2.5 rounded-full bg-brand-gold-light shadow-[0_0_16px_rgba(240,220,168,0.8)]"
          />
        </div>

        <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-brand-gold-light/75">
          Welcome back
        </p>
        <h1 className="mt-3 font-serif text-2xl font-semibold tracking-wide text-white sm:text-3xl">
          Preparing your dashboard
        </h1>
        <div
          aria-hidden="true"
          className="mt-7 h-[3px] w-40 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full w-[38%] rounded-full bg-brand-gold animate-[entry-loader-progress_1.4s_ease-in-out_infinite] motion-reduce:animate-none" />
        </div>
        <span className="sr-only">Please wait while the dashboard loads.</span>
      </div>
    </div>
  );
}
