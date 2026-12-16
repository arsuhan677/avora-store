"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";

export interface SaleBannerSettings {
  image?: string;
  badge?: string;
  title?: string;
  description?: string;
  end_date?: string;
  primary_cta_text?: string;
  primary_cta_href?: string;
  secondary_cta_text?: string;
  secondary_cta_href?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetIso?: string): TimeLeft {
  const target = targetIso ? new Date(targetIso).getTime() : Date.now() + 7 * 24 * 60 * 60 * 1000;
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function SaleCountdownBanner({
  settings = {},
}: {
  settings?: SaleBannerSettings;
}) {
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [] } = useTemplateSections(activeTemplate?.id);

  const storyBanner = useMemo(() => {
    const targetSection =
      sections.find((s) => s.settings_json?.shop_story_banner) ||
      sections.find((s) => s.section_type === "featured_products");
    return targetSection?.settings_json?.shop_story_banner as
      | {
          image?: string;
          title?: string;
          description?: string;
          is_active?: boolean;
          primary_cta_href?: string;
          end_date?: string;
        }
      | undefined;
  }, [sections]);

  const {
    image = storyBanner?.image?.trim() || "/placeholder.svg",
    badge = "LIMITED-TIME SALE",
    title = storyBanner?.title?.trim() || "Signature Collection, ৳300 off",
    description = storyBanner?.description?.trim() ||
      "Handpicked panjabis, shirts & t-shirts crafted for everyday elegance.",
    end_date = storyBanner?.end_date,
    primary_cta_text = "Shop Offer",
    primary_cta_href = storyBanner?.primary_cta_href?.trim() || "/shop",
    secondary_cta_text = "All Offers",
    secondary_cta_href = storyBanner?.primary_cta_href?.trim() || "/shop",
  } = settings;

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(end_date));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(end_date));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(end_date));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [end_date]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section className="section-padding">
      <div className="container-shop">
        <div className="grid overflow-hidden rounded-xl bg-brand-forest text-white shadow-lg lg:grid-cols-2">
          {/* Left Image */}
          <div className="relative min-h-[260px] sm:min-h-[340px] lg:min-h-[420px]">
            <Image
              src={image}
              alt={title}
              fill
              loading="lazy"
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          {/* Right Content */}
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-12">
            {badge && (
              <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span>{badge}</span>
              </div>
            )}

            <h2 className="font-serif text-3xl font-normal leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
              {title}
            </h2>

            {description && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:text-[15px]">
                {description}
              </p>
            )}

            {/* Countdown */}
            <div className="mt-6">
              <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                ENDS IN
              </p>
              <div className="flex items-center gap-2.5 sm:gap-3">
                {[
                  { label: "Days", value: pad(timeLeft.days) },
                  { label: "Hours", value: pad(timeLeft.hours) },
                  { label: "Min", value: pad(timeLeft.minutes) },
                  { label: "Sec", value: pad(timeLeft.seconds) },
                ].map((unit) => (
                  <div key={unit.label} className="flex flex-col items-center">
                    <div className="flex h-12 w-14 items-center justify-center rounded-md bg-black/25 font-sans text-xl font-bold tracking-wider text-white shadow-inner sm:h-14 sm:w-16 sm:text-2xl">
                      {unit.value}
                    </div>
                    <span className="mt-1.5 text-[11px] font-medium text-white/70">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={primary_cta_href}
                className="inline-flex h-11 items-center justify-center rounded-md bg-rose-700 px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-rose-600"
              >
                {primary_cta_text}
              </Link>
              {secondary_cta_text && (
                <Link
                  href={secondary_cta_href}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-white/25 px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
                >
                  {secondary_cta_text}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
