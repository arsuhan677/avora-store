"use client";

import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export interface GalleryImageItem {
  id: string;
  image: string;
  alt?: string;
  is_active: boolean;
  sort_order: number;
}

export function BookingGallerySection() {
  const { t } = useSiteSettings();
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [] } = useTemplateSections(activeTemplate?.id);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const galleryImages = useMemo(() => {
    const targetSection =
      sections.find((section) =>
        Array.isArray(section.settings_json?.booking_gallery),
      ) ||
      sections.find((section) => section.section_type === "featured_products") ||
      sections.find((section) => section.section_type === "hero_slider");

    const raw = targetSection?.settings_json?.booking_gallery;
    if (!Array.isArray(raw)) return [];

    const seenUrls = new Set<string>();
    return (raw as GalleryImageItem[])
      .filter((item) => {
        if (!item || !item.image || item.is_active === false) return false;
        const normalizedUrl = item.image.trim();
        if (!normalizedUrl || seenUrls.has(normalizedUrl)) return false;
        seenUrls.add(normalizedUrl);
        return true;
      })
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }, [sections]);

  const total = galleryImages.length;

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((previous) => (previous + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((previous) => (previous - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide, total]);

  const safeIndex = total > 0 ? activeIndex % total : 0;

  return (
    <section className="relative mt-0 w-full overflow-hidden bg-brand-cream pt-8 pb-16 md:mt-0 md:pt-12 md:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-32 h-96 w-96 rounded-full border border-brand-gold/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-16 h-72 w-72 rounded-full border border-brand-forest/5"
      />

      <div
        className={`relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:gap-16 lg:px-8 ${
          total > 0 ? "lg:grid-cols-[0.85fr_1.15fr]" : "max-w-3xl"
        }`}
      >
        <div className="max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-forest sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 text-brand-gold-dark" />
            {t("coffee.gallery.eyebrow")}
          </p>

          <p className="mb-3 text-xl leading-none text-brand-gold-dark">
            Welcome
          </p>
          <h2 className="font-serif text-3xl font-bold leading-[1.12] tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
            {t("coffee.gallery.title")}
            <span className="mt-1 block text-brand-gold-dark">
              {t("coffee.gallery.titleAccent")}
            </span>
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-brand-muted sm:text-base">
            {t("coffee.gallery.description")}
          </p>

          <Link
            href="/contact"
            className="group mt-8 inline-flex items-center gap-3 rounded-full bg-brand-forest px-6 py-3.5 text-sm font-semibold text-brand-gold shadow-lg shadow-brand-forest/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-xl active:scale-95 sm:px-7"
          >
            <CalendarDays className="h-4 w-4" />
            <span>{t("coffee.gallery.bookTable")}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <div className="mt-8 flex items-center gap-3 text-xs text-brand-muted">
            <span className="h-px w-9 bg-brand-gold-dark/50" />
            <span>{t("coffee.gallery.footnote")}</span>
          </div>
        </div>

        {total > 0 && (
          <div
            aria-label={t("coffee.gallery.ariaLabel")}
            className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-brand-forest-deep p-4 shadow-[0_28px_70px_rgba(8,27,23,0.2)] sm:p-6 md:p-8"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-brand-gold/15"
            />
            <div className="relative z-40 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                  {t("coffee.gallery.moments")}
                </p>
                <p className="mt-1 text-xs text-white/60">
                  {t("coffee.gallery.glimpse")}
                </p>
              </div>
              <p className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold tracking-wider text-white">
                {String(safeIndex + 1).padStart(2, "0")}
                <span className="mx-1.5 text-brand-gold/70">/</span>
                {String(total).padStart(2, "0")}
              </p>
            </div>

            <div
              className="relative mt-3 flex h-[330px] items-center justify-center sm:h-[390px] md:h-[430px]"
              onMouseEnter={() => setIsPaused(true)}
              style={{ perspective: "1200px" }}
            >
              {galleryImages.map((item, index) => {
                let offset = index - safeIndex;
                if (total > 2) {
                  if (offset > total / 2) offset -= total;
                  if (offset < -total / 2) offset += total;
                }

                const distance = Math.abs(offset);
                const isVisible = distance <= 2;
                const isActive = distance === 0;
                const horizontalOffset =
                  distance === 1
                    ? "clamp(7.25rem, 24vw, 15rem)"
                    : "clamp(10.5rem, 38vw, 24rem)";
                const translateX =
                  offset === 0
                    ? "0px"
                    : `${offset < 0 ? "-" : ""}${horizontalOffset}`;
                const scale =
                  distance === 0 ? 1 : distance === 1 ? 0.82 : 0.66;
                const rotateY =
                  distance === 0 ? 0 : offset * (distance === 1 ? -11 : -17);

                return (
                  <button
                    key={item.id || index}
                    type="button"
                    aria-label={t("coffee.gallery.showImage")
                      .replace("{{current}}", String(index + 1))
                      .replace("{{total}}", String(total))}
                    aria-pressed={isActive}
                    aria-hidden={!isVisible}
                    tabIndex={isVisible ? 0 : -1}
                    onClick={() => setActiveIndex(index)}
                    onFocus={() => setIsPaused(true)}
                    onBlur={() => setIsPaused(false)}
                    style={{
                      transform: `translate(-50%, -50%) translateX(${translateX}) scale(${scale}) rotateY(${rotateY}deg)`,
                      zIndex: isActive ? 30 : distance === 1 ? 20 : 10,
                      opacity: isVisible
                        ? isActive
                          ? 1
                          : distance === 1
                            ? 0.76
                            : 0.38
                        : 0,
                    }}
                    className={`absolute left-1/2 top-1/2 aspect-[4/5] w-[min(70vw,340px)] overflow-hidden rounded-2xl border bg-brand-cream-soft shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-700 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-4 focus-visible:ring-offset-brand-forest-deep ${
                      isActive
                        ? "border-brand-gold/80"
                        : "border-white/30"
                    } ${isVisible ? "pointer-events-auto" : "pointer-events-none"}`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt || `Coffee shop gallery ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/35 via-transparent to-transparent"
                    />
                  </button>
                );
              })}
            </div>

            <div className="relative z-40 flex items-center justify-between border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={prevSlide}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                aria-label="Previous gallery image"
                disabled={total <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-brand-gold hover:bg-brand-gold hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2">
                {galleryImages.map((item, index) => (
                  <button
                    key={item.id || index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    onFocus={() => setIsPaused(true)}
                    onBlur={() => setIsPaused(false)}
                    aria-label={`Go to gallery image ${index + 1}`}
                    aria-current={index === safeIndex ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
                      index === safeIndex
                        ? "w-8 bg-brand-gold"
                        : "w-1.5 bg-white/35 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                aria-label="Next gallery image"
                disabled={total <= 1}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-brand-gold hover:bg-brand-gold hover:text-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
