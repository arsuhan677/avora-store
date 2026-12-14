"use client";

import { Coffee, Heart, Sparkles } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const ritualSteps = [
  {
    number: "01",
    icon: Sparkles,
    title: "coffee.ritual.step1Title",
    description: "coffee.ritual.step1Description",
  },
  {
    number: "02",
    icon: Coffee,
    title: "coffee.ritual.step2Title",
    description: "coffee.ritual.step2Description",
  },
  {
    number: "03",
    icon: Heart,
    title: "coffee.ritual.step3Title",
    description: "coffee.ritual.step3Description",
  },
];

export function SaudiCoffeeRitualSection() {
  const { t } = useSiteSettings();

  return (
    <section className="relative overflow-hidden bg-brand-forest-deep py-20 text-white md:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 h-[28rem] w-[28rem] rounded-full border border-brand-gold/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/5"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16 lg:px-8">
        <div className="max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {t("coffee.ritual.eyebrow")}
          </p>
          <p className="mb-3 text-xl text-brand-gold-light">
            Coffee brings us together
          </p>
          <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            {t("coffee.ritual.title")}
            <span className="mt-1 block text-brand-gold">
              {t("coffee.ritual.titleAccent")}
            </span>
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
            {t("coffee.ritual.description")}
          </p>
          <div className="mt-8 flex items-center gap-3 text-xs font-medium text-white/55">
            <span className="h-px w-10 bg-brand-gold/70" />
            {t("coffee.ritual.welcomeLine")}
          </div>
        </div>

        <div className="relative grid gap-3 sm:grid-cols-3 sm:gap-4">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-10 hidden h-px bg-brand-gold/25 sm:block"
          />
          {ritualSteps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="relative rounded-3xl border border-white/10 bg-white/[0.045] p-5 transition-colors duration-300 hover:border-brand-gold/30 hover:bg-white/[0.07] sm:px-4 sm:py-6 lg:px-5"
              >
                <div className="relative z-10 mb-6 flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-gold/30 bg-brand-forest text-brand-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold tracking-[0.18em] text-brand-gold/70">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white sm:text-sm lg:text-base">
                  {t(step.title)}
                </h3>
                <p className="mt-2 text-xs leading-6 text-white/55 sm:text-[11px] lg:text-xs">
                  {t(step.description)}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
