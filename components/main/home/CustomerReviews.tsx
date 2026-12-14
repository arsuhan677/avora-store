"use client";

import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useReviews } from "@/hooks/useShopData";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Quote, Star } from "lucide-react";
import { useEffect, useState } from "react";

export function CustomerReviews() {
  const { data: reviews = [], isLoading } = useReviews(true);
  const { t } = useSiteSettings();
  const { ref, isVisible } = useScrollReveal();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (
      !carouselApi ||
      reviews.length < 2 ||
      isPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        carouselApi.scrollNext();
      }
    }, 4500);

    return () => window.clearInterval(timer);
  }, [carouselApi, isPaused, reviews.length]);

  if (isLoading || reviews.length === 0) return null;

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-brand-cream py-10 sm:py-12 md:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full border border-brand-gold/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 rounded-full border border-brand-forest/[0.06]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`mx-auto mb-7 max-w-2xl text-center reveal-base ${isVisible ? "reveal-visible" : ""}`}
        >
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-forest sm:text-xs">
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold-dark" />
            {t("home.customerReviews")}
          </span>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
            {t("home.customerReviews")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-brand-muted sm:text-base">
            {t("home.reviewSubtitle")}
          </p>
        </div>

        <Carousel
          aria-label={t("home.customerReviews")}
          className="mx-auto max-w-6xl"
          opts={{
            align: "start",
            direction: "ltr",
            loop: reviews.length > 1,
            slidesToScroll: 1,
          }}
          setApi={setCarouselApi}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <CarouselContent className="-ml-3 sm:-ml-4">
            {reviews.map((review) => (
              <CarouselItem
                key={review.id}
                className="basis-full pl-3 sm:basis-1/2 sm:pl-4 xl:basis-1/3"
              >
                <article className="flex h-full min-h-52 flex-col rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-[0_8px_24px_rgba(16,44,36,0.05)] transition-shadow duration-300 hover:shadow-[0_16px_34px_rgba(16,44,36,0.1)] sm:p-6">
                  <div className="mb-5 flex items-start justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-forest text-brand-gold">
                      <Quote aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div
                      aria-label={`${review.rating} out of 5 stars`}
                      className="flex gap-0.5"
                    >
                      {Array.from({ length: 5 }, (_, starIndex) => (
                        <Star
                          key={starIndex}
                          aria-hidden="true"
                          className={`h-4 w-4 ${
                            starIndex < review.rating
                              ? "fill-brand-gold text-brand-gold-dark"
                              : "text-brand-forest/15"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="line-clamp-5 flex-1 text-sm leading-7 text-brand-forest/80">
                    “{review.text}”
                  </p>

                  <div className="mt-6 border-t border-brand-forest/10 pt-4">
                    <p className="font-semibold text-brand-forest">{review.name}</p>
                  </div>
                </article>
              </CarouselItem>
            ))}
          </CarouselContent>

          {reviews.length > 1 && (
            <div className="mt-5 flex justify-center gap-3">
              <CarouselPrevious className="static translate-y-0 border-brand-forest/15 bg-white text-brand-forest hover:bg-brand-forest hover:text-brand-gold-light" />
              <CarouselNext className="static translate-y-0 border-brand-forest/15 bg-white text-brand-forest hover:bg-brand-forest hover:text-brand-gold-light" />
            </div>
          )}
        </Carousel>
      </div>
    </section>
  );
}
