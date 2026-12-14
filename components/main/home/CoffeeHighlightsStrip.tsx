"use client";

import { CalendarCheck, Coffee, Flame, Wifi } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const HIGHLIGHTS = [
  {
    icon: Coffee,
    title: "coffee.highlights.beansTitle",
    subtitle: "coffee.highlights.beansSubtitle",
  },
  {
    icon: Flame,
    title: "coffee.highlights.roastTitle",
    subtitle: "coffee.highlights.roastSubtitle",
  },
  {
    icon: Wifi,
    title: "coffee.highlights.workspaceTitle",
    subtitle: "coffee.highlights.workspaceSubtitle",
  },
  {
    icon: CalendarCheck,
    title: "coffee.highlights.bookingTitle",
    subtitle: "coffee.highlights.bookingSubtitle",
  },
];

export function CoffeeHighlightsStrip() {
  const { t } = useSiteSettings();

  return (
    <section className="relative w-full overflow-hidden border-y border-brand-gold/20 bg-brand-forest py-7 text-white md:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(45deg, transparent 47%, rgba(223,189,120,.5) 49%, transparent 51%), linear-gradient(-45deg, transparent 47%, rgba(223,189,120,.5) 49%, transparent 51%)",
          backgroundSize: "48px 48px",
          maskImage: "linear-gradient(90deg, transparent, black 18%, black 82%, transparent)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-4 transition-colors hover:border-brand-gold/30 hover:bg-white/[0.07] sm:px-5 lg:rounded-none lg:border-0 lg:border-r lg:border-white/15 lg:bg-transparent lg:px-6 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-brand-gold/30 bg-brand-gold/10 text-brand-gold shadow-inner">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight text-white">
                    {t(item.title)}
                  </p>
                  <p className="mt-1 truncate text-xs leading-relaxed text-white/60">
                    {t(item.subtitle)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
