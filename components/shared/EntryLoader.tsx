"use client";

import { Coffee } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type EntryLoaderTarget = "home" | "dashboard";

const SESSION_KEYS: Record<EntryLoaderTarget, string> = {
  home: "home-entry-loader-shown",
  dashboard: "dashboard-entry-loader-shown",
};

export function EntryLoader({
  target,
  keepUntilUnmount = false,
}: {
  target: EntryLoaderTarget;
  keepUntilUnmount?: boolean;
}) {
  const [visible, setVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const hasCheckedSession = useRef(false);

  useEffect(() => {
    if (!keepUntilUnmount && !hasCheckedSession.current) {
      hasCheckedSession.current = true;

      try {
        if (window.sessionStorage.getItem(SESSION_KEYS[target])) {
          const hideTimer = window.setTimeout(() => setVisible(false), 0);
          return () => window.clearTimeout(hideTimer);
        }
        window.sessionStorage.setItem(SESSION_KEYS[target], "true");
      } catch (error) {
        console.warn("Could not access session storage for the home loader:", error);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (keepUntilUnmount) {
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }

    const exitTimer = window.setTimeout(() => setIsExiting(true), 1100);
    const hideTimer = window.setTimeout(() => setVisible(false), 1550);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [keepUntilUnmount, target]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={
        target === "dashboard"
          ? "Loading the dashboard"
          : "Loading the home page"
      }
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-brand-forest-deep text-white transition-opacity duration-500 motion-reduce:transition-none ${
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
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
          {target === "dashboard" ? "Welcome back" : "A warm welcome awaits"}
        </p>
        <h1 className="mt-3 font-serif text-2xl font-semibold tracking-wide text-white sm:text-3xl">
          {target === "dashboard"
            ? "Preparing your dashboard"
            : "Brewing your experience"}
        </h1>
        <div
          aria-hidden="true"
          className="mt-7 h-[3px] w-40 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full w-[38%] rounded-full bg-brand-gold animate-[home-loader-progress_1.4s_ease-in-out_infinite] motion-reduce:animate-none" />
        </div>
        <span className="sr-only">
          {target === "dashboard"
            ? "Please wait while the dashboard loads."
            : "Please wait while the home page loads."}
        </span>
      </div>
    </div>
  );
}
