"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { RevealSection } from "@/components/main/home/RevealSection";
import {
  ArrowRight,
  ChevronRight,
  Coffee,
  Flame,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const VALUE_ICONS = [Coffee, Flame, HeartHandshake, Sparkles];

const DEFAULT_VALUES = [
  {
    title: "pages.about.value1Title",
    text: "pages.about.value1Text",
  },
  {
    title: "pages.about.value2Title",
    text: "pages.about.value2Text",
  },
  {
    title: "pages.about.value3Title",
    text: "pages.about.value3Text",
  },
  {
    title: "pages.about.value4Title",
    text: "pages.about.value4Text",
  },
];

const DEFAULT_STATS = [
  { value: "15+", label: "pages.about.stat1" },
  { value: "100%", label: "pages.about.stat2" },
  { value: "4.9", label: "pages.about.stat3" },
  { value: "7 Days", label: "pages.about.stat4" },
];

const ROASTING_PILLARS = [
  {
    step: "01",
    title: "pages.about.roast1Title",
    text: "pages.about.roast1Text",
  },
  {
    step: "02",
    title: "pages.about.roast2Title",
    text: "pages.about.roast2Text",
  },
  {
    step: "03",
    title: "pages.about.roast3Title",
    text: "pages.about.roast3Text",
  },
];

export default function AboutPage() {
  const { data: s, isLoading } = useStoreSettings();
  const { t } = useSiteSettings();

  const heroTitle = s?.about_hero_title || t("pages.about.defaultHeroTitle");
  const heroImage =
    s?.about_hero_image ||
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1920&q=80";
  const storyTitle = s?.about_story_title || t("pages.about.defaultStoryTitle");
  const storyImage =
    s?.about_story_image ||
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80";

  const storyP1 =
    s?.about_story_p1 ||
    t("pages.about.storyParagraph1");
  const storyP2 =
    s?.about_story_p2 ||
    t("pages.about.storyParagraph2");

  const customValues = [1, 2, 3, 4].map((i) => ({
    title: (s as Record<string, string> | undefined)?.[`about_value_${i}_title`] || "",
    text: (s as Record<string, string> | undefined)?.[`about_value_${i}_text`] || "",
  }));
  const hasCustomValues = customValues.some((v) => v.title || v.text);
  const values = (hasCustomValues ? customValues : DEFAULT_VALUES).map((v, i) => ({
    ...v,
    title: hasCustomValues ? v.title : t(v.title),
    text: hasCustomValues ? v.text : t(v.text),
    Icon: VALUE_ICONS[i],
  }));

  const customStats = [1, 2, 3, 4].map((i) => ({
    value: (s as Record<string, string> | undefined)?.[`about_stat_${i}_value`] || "",
    label: (s as Record<string, string> | undefined)?.[`about_stat_${i}_label`] || "",
  }));
  const hasCustomStats = customStats.some((st) => st.value || st.label);
  const stats = hasCustomStats
    ? customStats
    : DEFAULT_STATS.map((stat) => ({ ...stat, label: t(stat.label) }));

  if (isLoading) {
    return (
      <div className="min-h-[70vh] pt-28 flex flex-col items-center justify-center bg-brand-cream">
        <div className="w-11 h-11 border-4 border-brand-forest border-t-brand-gold rounded-full animate-spin" />
        <p className="mt-4 text-sm text-brand-muted font-medium">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-brand-cream text-brand-forest">
      <RevealSection>
      <section className="relative isolate overflow-hidden bg-brand-forest text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border border-brand-gold/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-52 -right-24 h-[30rem] w-[30rem] rounded-full border border-white/10"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-16">
          <div className="order-1 space-y-5 lg:space-y-7">
            <nav
              aria-label="Breadcrumb"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white/75 backdrop-blur"
            >
              <Link href="/" className="transition-colors hover:text-brand-gold">
                {t("nav.home")}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="text-brand-gold">{t("footer.aboutUs")}</span>
            </nav>

            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
              <Sparkles aria-hidden="true" className="h-4 w-4" />
              <span>{t("pages.about.specialtyRoastery")}</span>
            </div>

            <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {heroTitle}
            </h1>

            <p className="max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8">
              {t("pages.about.heroSubtitle")}
            </p>

            <div className="flex items-center gap-3 pt-1">
              <span className="h-px w-12 bg-brand-gold" />
              <span className="text-xs font-medium tracking-wide text-white/60">
                {t("pages.about.freshArabica")}
              </span>
            </div>
          </div>

          <div className="relative order-2 mx-auto w-full max-w-xl px-2">
            <div
              aria-hidden="true"
              className="absolute -inset-2 rotate-2 rounded-[2rem] border border-brand-gold/35"
            />
            <div className="group relative aspect-[1.5] overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.35)] lg:aspect-[1.1]">
              <img
                src={heroImage}
                alt={heroTitle}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/85 via-brand-forest/10 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-brand-forest/75 p-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
                  <Coffee aria-hidden="true" className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                    {t("pages.about.specialtyRoastery")}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-white sm:text-sm">
                    {t("pages.about.freshArabica")}
                  </span>
                </span>
              </div>
            </div>
            <span className="absolute -right-1 -top-4 flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/35 bg-brand-forest text-brand-gold shadow-xl sm:-right-3 sm:-top-5 sm:h-14 sm:w-14">
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            </span>
          </div>
        </div>
      </section>
      </RevealSection>

      <RevealSection>
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-20 h-56 w-56 rounded-full border border-brand-gold/20"
        />
        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative order-2 lg:order-1">
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -left-4 hidden h-32 w-32 rounded-[2rem] border border-brand-gold/50 sm:block"
            />
            <div className="group relative aspect-[1.15] overflow-hidden rounded-[2rem] border border-brand-forest/10 bg-brand-cream-soft shadow-[0_28px_70px_rgba(16,44,36,0.16)] sm:aspect-[1.25]">
              <img
                src={storyImage}
                alt={storyTitle}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/65 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 shadow-lg backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-gold">
                  <Coffee aria-hidden="true" className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark">
                    {t("pages.about.specialtyRoastery")}
                  </span>
                  <span className="mt-1 block text-xs font-semibold text-brand-forest">
                    {t("pages.about.freshArabica")}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="order-1 space-y-5 lg:order-2 lg:space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-gold-dark">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              {t("pages.about.whoWeAre")}
            </span>

            <h2 className="max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
              {storyTitle}
            </h2>

            <div className="space-y-4 text-sm leading-7 text-brand-muted sm:text-base sm:leading-8">
              <p>{storyP1}</p>
              <blockquote className="rounded-e-2xl border-s-2 border-brand-gold bg-white/75 px-5 py-4 font-medium italic text-brand-forest/85 shadow-sm">
                {storyP2}
              </blockquote>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-forest px-6 py-3 text-sm font-semibold text-brand-gold shadow-lg shadow-brand-forest/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-xl active:translate-y-0 sm:px-7"
              >
                <span>{t("pages.about.exploreMenu")}</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center rounded-full border border-brand-forest/15 bg-white/60 px-6 py-3 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-gold hover:bg-brand-gold/15 sm:px-7"
              >
                {t("pages.about.bookTable")}
              </Link>
            </div>
          </div>
        </div>
      </section>
      </RevealSection>

      <RevealSection>
      <section className="relative isolate overflow-hidden bg-brand-forest py-16 text-white sm:py-20 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 -top-32 h-80 w-80 rounded-full border border-brand-gold/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 -right-20 h-96 w-96 rounded-full border border-white/10"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl space-y-4 text-center sm:mb-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/30 bg-white/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
              <Flame aria-hidden="true" className="h-4 w-4" />
              {t("pages.about.ourCraft")}
            </span>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
              {t("pages.about.harvestToCup")}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {ROASTING_PILLARS.map((item, index) => {
              const Icon = index === 0 ? Coffee : index === 1 ? Flame : Sparkles;

              return (
                <article
                  key={item.step}
                  className="group flex min-h-64 flex-col rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/40 hover:bg-white/[0.075] sm:p-8"
                >
                  <div className="mb-7 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-gold/30 bg-brand-gold/10 text-brand-gold transition-colors group-hover:bg-brand-gold group-hover:text-brand-forest">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-4xl font-semibold text-white/20">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mb-3 text-xl font-semibold text-white sm:text-2xl">
                    {t(item.title)}
                  </h3>
                  <p className="text-sm leading-7 text-white/65 sm:text-base">
                    {t(item.text)}
                  </p>
                  <span className="mt-auto flex items-center gap-3 pt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold/75">
                    <span className="h-px w-8 bg-brand-gold/60" />
                    {item.step}
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      </RevealSection>

      <RevealSection>
      <section className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-forest/10 bg-white/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-gold-dark">
            <HeartHandshake aria-hidden="true" className="h-4 w-4" />
            {t("pages.about.ourPillars")}
          </span>
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
            {t("pages.about.whatDefinesUs")}
          </h2>
          <p className="text-sm leading-7 text-brand-muted sm:text-base">
            {t("pages.about.pillarsDescription")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
          {values.map((v, idx) => {
            if (!v.title && !v.text) return null;

            return (
              <article
                key={idx}
                className="group relative overflow-hidden rounded-[1.6rem] border border-brand-forest/10 bg-white p-6 shadow-[0_12px_34px_rgba(16,44,36,0.055)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(16,44,36,0.12)] sm:p-7"
              >
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-gold/20 via-brand-gold to-brand-gold/20" />
                <div className="mb-6 flex items-center justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-forest/10 bg-brand-cream text-brand-forest transition-all duration-300 group-hover:border-brand-forest group-hover:bg-brand-forest group-hover:text-brand-gold">
                    <v.Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <span className="font-serif text-sm font-semibold tracking-[0.18em] text-brand-gold-dark/70">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mb-3 text-lg font-semibold leading-snug text-brand-forest sm:text-xl">
                  {v.title}
                </h3>
                <p className="text-sm leading-7 text-brand-muted/90">{v.text}</p>
              </article>
            );
          })}
        </div>

        <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-forest px-5 py-9 text-white shadow-[0_28px_70px_rgba(16,44,36,0.18)] sm:px-8 sm:py-12 md:px-12 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-32 h-72 w-72 rounded-full bg-brand-gold/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-brand-gold/10 blur-3xl"
          />

          <div className="relative grid grid-cols-2 gap-y-8 md:grid-cols-4 md:gap-4">
            {stats.map((st, idx) => {
              if (!st.value && !st.label) return null;

              return (
                <div
                  key={idx}
                  className="space-y-2 px-2 text-center sm:px-4 md:border-e md:border-white/10 md:last:border-e-0"
                >
                  <p className="font-serif text-3xl font-semibold tracking-tight text-brand-gold sm:text-4xl md:text-5xl">
                    {st.value}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65 sm:text-xs sm:tracking-[0.18em]">
                    {st.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </RevealSection>
    </div>
  );
}
