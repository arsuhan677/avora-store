"use client";

import { Button } from "@/components/ui/button";
import { useSliderSlides, type SliderSlide } from "@/hooks/useShopData";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

function HeroPanel({
  slotNumber,
  slides,
  featured = false,
  className = "",
}: {
  slotNumber: number;
  slides: SliderSlide[];
  featured?: boolean;
  className?: string;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const activeIndex = currentSlide % slides.length;

  const nextSlide = useCallback(() => {
    if (slides.length < 2) return;
    setCurrentSlide((previous) => (previous + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length < 2) return;
    setCurrentSlide((previous) => (previous - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!isAutoPlayEnabled || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(nextSlide, 5000 + slotNumber * 1000);
    return () => window.clearInterval(timer);
  }, [isAutoPlayEnabled, nextSlide, slides.length, slotNumber]);

  const handleTouchStart = (event: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(event.targetTouches[0].clientX);
  };

  const handleTouchMove = (event: React.TouchEvent) => {
    setTouchEnd(event.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) nextSlide();
    if (distance < -50) prevSlide();
  };

  return (
    <div
      className={`group/tile relative min-h-0 overflow-hidden bg-[#102c24] ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-label={`Homepage image panel ${slotNumber}`}
    >
      {slides.map((slide, slideIndex) => {
        const isActive = slideIndex === activeIndex;
        const heading = slide.heading?.trim();
        const description = slide.text?.trim();
        const ctaText = slide.cta_text?.trim();
        const ctaTarget = slide.cta_link?.trim() || "/shop";

        return (
          <Link
            key={slide.id}
            href={ctaTarget}
            aria-hidden={!isActive}
            tabIndex={isActive ? undefined : -1}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${
              isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={heading || `Homepage promotion in panel ${slotNumber}`}
              fill
              priority={featured && isActive}
              className="object-cover transition-transform duration-[7000ms] ease-out group-hover/tile:scale-[1.02] motion-reduce:transition-none"
              sizes={featured ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 50vw, 34vw"}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
            <div className={`absolute inset-0 flex items-end text-white ${featured ? "p-4 sm:p-6 md:p-5 lg:p-8" : "p-3 sm:p-5 md:p-4 lg:p-6"}`}>
              <div className={featured ? "max-w-xl" : "max-w-[18rem]"}>
                {heading && (
                  featured ? (
                    <h1 className="text-2xl font-semibold leading-tight tracking-tight drop-shadow sm:text-3xl md:text-4xl lg:text-5xl">
                      {heading}
                    </h1>
                  ) : (
                    <h2 className="text-sm font-semibold leading-tight drop-shadow sm:text-lg lg:text-2xl">
                      {heading}
                    </h2>
                  )
                )}
                {featured && description && (
                  <p className="mt-2 line-clamp-2 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm md:mt-3">
                    {description}
                  </p>
                )}
                {ctaText && (
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold text-[#f0d99f] ${
                      featured ? "mt-3 text-xs sm:mt-5 sm:text-sm" : "mt-2 text-[10px] sm:mt-3 sm:text-xs"
                    }`}
                  >
                    {ctaText}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            </div>
          </Link>
        );
      })}

      {slides.length > 1 && (
        <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 sm:bottom-3 sm:right-3">
          <button
            type="button"
            onClick={prevSlide}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfbd78]"
            aria-label={`Previous image in panel ${slotNumber}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentSlide(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === activeIndex ? "w-5 bg-[#dfbd78]" : "w-1.5 bg-white/70"
              }`}
              aria-label={`Show image ${index + 1} in panel ${slotNumber}`}
              aria-current={index === activeIndex ? "true" : undefined}
            />
          ))}
          <button
            type="button"
            onClick={nextSlide}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfbd78]"
            aria-label={`Next image in panel ${slotNumber}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAutoPlayEnabled((enabled) => !enabled)}
            className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfbd78]"
            aria-label={isAutoPlayEnabled ? `Pause panel ${slotNumber}` : `Play panel ${slotNumber}`}
            aria-pressed={isAutoPlayEnabled}
          >
            {isAutoPlayEnabled ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
          </button>
        </div>
      )}
    </div>
  );
}

export function HeroSlider({ initialSlides }: { initialSlides?: SliderSlide[] }) {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSliderSlides(true, initialSlides);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    if (!(isLoading || isFetching)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsStuck(false);
      return;
    }
    const timer = window.setTimeout(() => setIsStuck(true), 10000);
    return () => window.clearTimeout(timer);
  }, [isLoading, isFetching]);

  if (isError) {
    return (
      <section className="flex min-h-72 w-full items-center justify-center bg-[#102c24] px-6 text-center text-white">
        <div className="flex flex-col items-center gap-4">
          <p className="font-medium text-white/75">
            Couldn&apos;t load the slider. {error instanceof Error ? error.message : ""}
          </p>
          <Button
            className="rounded-full bg-[#d7b56d] px-6 text-[#102c24] hover:bg-[#e6c982]"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || isFetching) {
    return (
      <section className="w-full px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
        <div className="container-shop">
          <div className="grid aspect-[1/1] grid-cols-1 gap-1 animate-pulse bg-[#102c24] md:aspect-[2.25/1] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:grid-rows-2">
            <div className="bg-gradient-to-br from-[#163c30] via-[#102c24] to-[#081b17] md:row-span-2" />
            <div className="hidden bg-gradient-to-br from-[#163c30] via-[#102c24] to-[#081b17] md:block" />
            <div className="hidden bg-gradient-to-br from-[#163c30] via-[#102c24] to-[#081b17] md:block" />
          </div>
          {isStuck && (
            <div className="mt-4 flex justify-center">
              <Button
                className="rounded-full bg-[#d7b56d] px-6 text-[#102c24] hover:bg-[#e6c982]"
                onClick={() => refetch()}
              >
                Loading too long — Retry
              </Button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const slidesWithSlots = slides.map((slide, index) => ({
    ...slide,
    slot_number:
      Number.isInteger(slide.slot_number) && slide.slot_number >= 1 && slide.slot_number <= 3
        ? slide.slot_number
        : index < 3
          ? index + 1
          : 1,
  }));
  const panels = [1, 2, 3]
    .map((slotNumber) => ({
      slotNumber,
      slides: slidesWithSlots.filter((slide) => slide.slot_number === slotNumber),
    }))
    .filter((panel) => panel.slides.length > 0);

  if (panels.length === 0) {
    return (
      <section className="flex min-h-72 w-full items-center justify-center bg-[#102c24] px-6 text-center text-white">
        <p className="font-medium text-white/75">A warm welcome is waiting for you.</p>
      </section>
    );
  }

  const mainPanel = panels.find((panel) => panel.slotNumber === 1) || panels[0];
  const sidePanels = panels.filter((panel) => panel.slotNumber !== mainPanel.slotNumber);
  const hasTwoSidePanels = sidePanels.length > 1;

  return (
    <section className="w-full px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
      <div className="container-shop">
        <div
          className={`group relative grid grid-cols-1 gap-1 overflow-hidden rounded-lg bg-white ${
            sidePanels.length > 0
              ? "md:aspect-[2.25/1] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
              : "md:aspect-[2.25/1]"
          } ${hasTwoSidePanels ? "md:grid-rows-2" : ""}`}
          aria-label="Featured promotions"
        >
          <HeroPanel
            key={`panel-${mainPanel.slotNumber}`}
            slotNumber={mainPanel.slotNumber}
            slides={mainPanel.slides}
            featured
            className={`aspect-[1.55/1] md:aspect-auto ${hasTwoSidePanels ? "md:row-span-2" : ""}`}
          />
          {sidePanels.length > 0 && (
            <div className={`grid gap-1 md:contents ${hasTwoSidePanels ? "grid-cols-2" : "grid-cols-1"}`}>
              {sidePanels.map((panel) => (
                <HeroPanel
                  key={`panel-${panel.slotNumber}`}
                  slotNumber={panel.slotNumber}
                  slides={panel.slides}
                  className="aspect-[1.35/1] md:aspect-auto"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
