"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Quote, Sparkles } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useReviews } from "@/hooks/useShopData";

interface FeatureTab {
  id: string;
  labelKey: string;
  headingKey: string;
  descriptionKey: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
}

const FEATURE_TABS: FeatureTab[] = [
  {
    id: "fresh-coffee",
    labelKey: "coffee.feature.freshTab",
    headingKey: "coffee.feature.freshHeading",
    descriptionKey: "coffee.feature.freshDescription",
    ctaHref: "/shop",
    image: "/images/coffee-feature/coffee-day-pour.jpeg",
    imageAlt: "F Coffee House coffee of the day being poured into a cup",
  },
  {
    id: "guest-experience",
    labelKey: "coffee.feature.guestTab",
    headingKey: "coffee.feature.guestHeading",
    descriptionKey: "coffee.feature.guestDescription",
    ctaHref: "/shop",
    image: "/images/coffee-feature/coffee-house-storefront.jpeg",
    imageAlt: "F Coffee House storefront illuminated at night",
  },
  {
    id: "our-community",
    labelKey: "coffee.feature.communityTab",
    headingKey: "coffee.feature.communityHeading",
    descriptionKey: "coffee.feature.communityDescription",
    ctaHref: "/shop",
    image: "/images/coffee-feature/coffee-outdoor-seating.jpeg",
    imageAlt: "F Coffee House coffee on the outdoor seating patio",
  },
];

export function CoffeeFeatureSection() {
  const { t } = useSiteSettings();
  const { data: reviews = [] } = useReviews(true);
  const [activeTabId, setActiveTabId] = useState<string>("guest-experience");
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [isFeaturePaused, setIsFeaturePaused] = useState(false);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const activeTab =
    FEATURE_TABS.find((tab) => tab.id === activeTabId) || FEATURE_TABS[1];
  const activeReview =
    reviews.length > 0 ? reviews[activeReviewIndex % reviews.length] : null;

  useEffect(() => {
    if (
      isFeaturePaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;

      setActiveTabId((currentId) => {
        const currentIndex = FEATURE_TABS.findIndex(
          (tab) => tab.id === currentId,
        );
        return FEATURE_TABS[(currentIndex + 1) % FEATURE_TABS.length].id;
      });
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isFeaturePaused]);

  useEffect(() => {
    if (
      reviews.length < 2 ||
      isReviewPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setActiveReviewIndex((index) => (index + 1) % reviews.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isReviewPaused, reviews.length]);

  return (
    <section
      className="relative w-full overflow-hidden bg-brand-cream py-20 md:py-28"
      onMouseEnter={() => setIsFeaturePaused(true)}
      onMouseLeave={() => setIsFeaturePaused(false)}
      onFocusCapture={() => setIsFeaturePaused(true)}
      onBlurCapture={() => setIsFeaturePaused(false)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-32 h-96 w-96 rounded-full border border-brand-gold/25"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-gold/50 bg-white/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-forest sm:text-xs">
              <Sparkles className="h-4 w-4 text-brand-gold-dark" />
              {t("coffee.feature.badge")}
            </div>

            <div
              className="mb-7 flex flex-wrap gap-2"
              role="tablist"
              aria-label={t("coffee.feature.tabsLabel")}
            >
              {FEATURE_TABS.map((tab, index) => {
                const isActive = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    id={`feature-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`feature-panel-${tab.id}`}
                    onClick={() => setActiveTabId(tab.id)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:px-4 sm:text-sm ${
                      isActive
                        ? "border-brand-forest bg-brand-forest text-brand-gold shadow-md shadow-brand-forest/15"
                        : "border-brand-forest/15 bg-white/75 text-brand-forest/75 hover:border-brand-gold-dark/50 hover:bg-white"
                    }`}
                  >
                    <span className="mr-1.5 text-[10px] opacity-60">
                      0{index + 1}
                    </span>
                    {t(tab.labelKey)}
                  </button>
                );
              })}
            </div>

            <div
              id={`feature-panel-${activeTab.id}`}
              role="tabpanel"
              aria-labelledby={`feature-tab-${activeTab.id}`}
              key={activeTab.id}
              className="animate-in fade-in slide-in-from-bottom-2 duration-700 ease-out"
            >
              <p className="mb-3 text-sm font-medium text-brand-gold-dark">
                Coffee brings us together
              </p>
              <h2 className="max-w-xl text-3xl font-semibold leading-[1.14] tracking-tight text-brand-forest sm:text-4xl lg:text-[42px]">
                {t(activeTab.headingKey)}
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-brand-muted sm:text-base">
                {t(activeTab.descriptionKey)}
              </p>
              <Link
                href={activeTab.ctaHref}
                className="group mt-7 inline-flex items-center gap-3 rounded-lg bg-brand-forest px-6 py-3.5 text-sm font-semibold text-brand-gold shadow-lg shadow-brand-forest/15 transition-all hover:-translate-y-0.5 hover:bg-brand-forest-soft"
              >
                {t("coffee.feature.cta")}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="mt-9 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-muted/80">
              <span className="h-px w-9 bg-brand-gold-dark/70" />
              {t("coffee.feature.madeTogether")}
            </div>
          </div>

          <div className="relative lg:col-span-7">
            <div className="relative aspect-[1.14] overflow-hidden rounded-[1.75rem] border border-brand-gold/35 bg-brand-cream-soft shadow-[0_28px_70px_rgba(16,44,36,0.18)] sm:aspect-[1.3]">
              <img
                key={activeTab.id}
                src={activeTab.image}
                alt={activeTab.imageAlt}
                loading="lazy"
                className="h-full w-full animate-in fade-in duration-700 ease-out object-cover transition-transform hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/70 via-transparent to-brand-forest/10" />
              <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-brand-forest/45 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md sm:left-7 sm:top-7">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                {t("coffee.feature.momentLabel")}
              </div>
              <div className="absolute bottom-5 left-5 text-white sm:bottom-7 sm:left-7">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-gold-light">
                  Welcome
                </p>
                <p className="mt-1 text-lg font-semibold">{t("coffee.feature.stayAnotherCup")}</p>
              </div>
              <div className="absolute bottom-5 right-5 flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold/50 bg-brand-forest/55 text-brand-gold backdrop-blur-md sm:bottom-7 sm:right-7">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            {activeReview && (
              <div
                className="relative z-10 ml-auto mt-[-1.25rem] min-h-[250px] w-[min(92%,360px)] rounded-2xl border border-brand-gold/25 bg-brand-forest p-5 text-white shadow-[0_20px_50px_rgba(8,27,23,0.28)] sm:absolute sm:-bottom-7 sm:right-[-1rem] sm:mt-0 sm:min-h-[270px] sm:w-[340px] sm:p-6"
                onMouseEnter={() => setIsReviewPaused(true)}
                onMouseLeave={() => setIsReviewPaused(false)}
              >
                <div
                  key={activeReview.id}
                  className="animate-in fade-in slide-in-from-bottom-1 duration-500"
                >
                  <Quote aria-hidden="true" className="mb-3 h-5 w-5 text-brand-gold" />
                  <p dir="auto" className="line-clamp-4 text-start text-sm leading-6 text-white/90">
                    &ldquo;{activeReview.text}&rdquo;
                  </p>
                  <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-4">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-gold/70 bg-brand-forest-soft text-sm font-semibold text-brand-gold"
                    >
                      {activeReview.name.trim().slice(0, 1).toLocaleUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p dir="auto" className="truncate text-start text-sm font-semibold text-white">
                        {activeReview.name}
                      </p>
                      <p className="truncate text-xs text-white/60">
                        {t("coffee.feature.happyCustomer")}
                      </p>
                    </div>
                    <div
                      className="ml-auto flex shrink-0 gap-0.5 text-brand-gold"
                      aria-label={`${activeReview.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <span
                          key={index}
                          aria-hidden="true"
                          className={index < activeReview.rating ? "" : "text-white/25"}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <span className="pointer-events-none absolute -bottom-12 -left-8 hidden h-24 w-24 rounded-full border border-brand-gold/30 lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
