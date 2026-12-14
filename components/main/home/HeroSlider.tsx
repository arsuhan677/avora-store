"use client";

import { Button } from "@/components/ui/button";
import { useSliderSlides } from "@/hooks/useShopData";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

import { SliderSlide } from "@/hooks/useShopData";

export function HeroSlider({ initialSlides }: { initialSlides?: SliderSlide[] }) {
  const {
    data: slides = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useSliderSlides(true, initialSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isStuck, setIsStuck] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const nextSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Swipe handlers
  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }
  };

  useEffect(() => {
    if (!(isLoading || isFetching)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsStuck(false);
      return;
    }
    const t = window.setTimeout(() => setIsStuck(true), 10000);
    return () => window.clearTimeout(t);
  }, [isLoading, isFetching]);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(nextSlide, 7000);
    return () => clearInterval(timer);
  }, [nextSlide, slides.length]);

  if (isError) {
    return (
      <section className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-[#102c24] px-6 text-center text-white">
        <div className="flex flex-col items-center gap-4">
          <p className="font-medium text-white/75">
            Couldn&apos;t load the slider.{" "}
            {error instanceof Error ? error.message : ""}
          </p>
          <Button className="rounded-full bg-[#d7b56d] px-6 text-[#102c24] hover:bg-[#e6c982]" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      </section>
    );
  }

  if (isLoading || isFetching) {
    return (
      <section className="w-full bg-[#102c24]">
        <div className="relative h-[620px] w-full animate-pulse overflow-hidden bg-gradient-to-br from-[#163c30] via-[#102c24] to-[#081b17] sm:h-[680px] lg:h-[740px]">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#d7b56d]/30 border-t-[#d7b56d]" />
            {isStuck && (
              <Button className="rounded-full bg-[#d7b56d] px-6 text-[#102c24] hover:bg-[#e6c982]" onClick={() => refetch()}>
                Loading too long — Retry
              </Button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-[#102c24] px-6 text-center text-white">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="h-8 w-8 text-[#d7b56d]" />
          <p className="font-medium text-white/75">A warm welcome is waiting for you.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full">
      <div
        className="group relative h-[620px] w-full overflow-hidden bg-[#102c24] sm:h-[680px] lg:h-[740px] xl:h-[780px]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          const headingText = slide.heading?.trim() || "";
          const descriptionText = slide.text?.trim() || "";
          const heading = headingText;
          const description = descriptionText;
          const ctaText = slide.cta_text?.trim() || "Discover the Menu";
          const ctaTarget = slide.cta_link?.trim() || "/menu";

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              inert={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt={heading || "Cafe hero slide"}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? "high" : "low"}
                className={`object-cover transition-transform duration-[8000ms] ease-out ${
                  isActive ? "scale-100" : "scale-105"
                }`}
                sizes="100vw"
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(7, 27, 22, .96) 0%, rgba(10, 39, 31, .88) 38%, rgba(10, 39, 31, .48) 72%, rgba(8, 24, 20, .24) 100%), linear-gradient(0deg, rgba(5, 20, 16, .64) 0%, transparent 42%, rgba(5, 20, 16, .24) 100%)",
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.13]"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, transparent 47%, rgba(225, 190, 119, .55) 49%, transparent 51%), linear-gradient(-45deg, transparent 47%, rgba(225, 190, 119, .55) 49%, transparent 51%)",
                  backgroundSize: "68px 68px",
                  maskImage:
                    "linear-gradient(90deg, black 0%, transparent 54%)",
                }}
              />

              <div className="pointer-events-none absolute -right-20 top-12 h-72 w-72 rounded-full border border-[#dfbd78]/20 sm:right-[8%] sm:top-16 sm:h-96 sm:w-96" />
              <div className="pointer-events-none absolute -right-8 top-24 h-52 w-52 rounded-full border border-[#dfbd78]/15 sm:right-[12%] sm:top-28 sm:h-72 sm:w-72" />

              <div className="absolute inset-0 z-10 flex items-center">
                <div className="container-shop w-full px-6 py-16 sm:px-10 md:px-14 lg:px-20">
                  <div
                    className={`flex max-w-3xl flex-col items-start text-left ${
                      isActive ? "home-copy-enter" : ""
                    }`}
                  >
                    <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#e1c27e]/35 bg-[#102c24]/65 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#f0d99f] backdrop-blur-md sm:text-xs">
                      <Sparkles className="h-4 w-4 text-[#e2bd70]" />
                      <span>
                        A Saudi Welcome, Reimagined
                      </span>
                    </div>

                    <p className="mb-3 text-lg font-medium text-[#e8c879] sm:text-xl">
                      Welcome
                    </p>

                    {heading && (
                      <h1
                        className={`max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl lg:text-7xl ${
                          isActive
                            ? "translate-y-0 opacity-100"
                            : "translate-y-4 opacity-0"
                        } transition-all duration-700 delay-200`}
                      >
                        {heading}
                      </h1>
                    )}

                    {description && (
                      <p
                        className={`mt-6 max-w-xl text-sm leading-7 text-white/80 sm:text-base md:text-lg ${
                          isActive
                            ? "translate-y-0 opacity-100"
                            : "translate-y-4 opacity-0"
                        } transition-all duration-700 delay-300`}
                      >
                        {description}
                      </p>
                    )}

                    <div
                      className={`mt-8 flex flex-wrap items-center gap-3 sm:gap-4 ${
                        isActive
                          ? "translate-y-0 opacity-100"
                          : "translate-y-4 opacity-0"
                      } transition-all duration-700 delay-500`}
                    >
                      <Link
                        href={ctaTarget}
                        className="group inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#dfbd78] px-6 py-3 text-sm font-bold text-[#102c24] shadow-[0_12px_36px_rgba(0,0,0,0.22)] transition-all hover:-translate-y-0.5 hover:bg-[#edcf8b] sm:px-7"
                      >
                        <span>{ctaText}</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                      <Link
                        href="/checkout"
                        className="inline-flex min-h-12 items-center rounded-lg border border-white/30 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-[#dfbd78] hover:bg-white/10 sm:px-7"
                      >
                        Reserve a Table
                      </Link>
                    </div>

                    <div className="mt-10 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.2em] text-white/55 sm:text-xs">
                      <span className="h-px w-10 bg-[#dfbd78]" />
                      <span>
                        Good food. Generous welcome.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-4 top-6 z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#102c24]/55 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-[#dfbd78] hover:bg-[#102c24]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfbd78] sm:left-7 sm:h-12 sm:w-12 md:flex lg:top-1/2 lg:-translate-y-1/2"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-4 top-6 z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#102c24]/55 text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-[#dfbd78] hover:bg-[#102c24]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfbd78] sm:right-7 sm:h-12 sm:w-12 md:flex lg:top-1/2 lg:-translate-y-1/2"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {slides.length > 1 && (
          <div className="absolute bottom-7 left-6 z-20 flex items-center gap-2 sm:left-10 lg:left-20">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  index === currentSlide
                    ? "w-10 bg-[#dfbd78]"
                    : "w-5 bg-white/40 hover:bg-white/75"
                }`}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === currentSlide ? "true" : undefined}
              />
            ))}
          </div>
        )}

        <div className="absolute bottom-6 right-6 z-20 hidden items-center gap-2 text-xs font-medium tracking-[0.2em] text-white/70 sm:flex sm:right-10 lg:right-20">
          <span className="text-[#e1c27e]">{String(currentSlide + 1).padStart(2, "0")}</span>
          <span className="h-px w-6 bg-white/35" />
          <span>{String(slides.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}
