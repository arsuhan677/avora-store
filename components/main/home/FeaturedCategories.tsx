"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";
import { useCategories } from "@/hooks/useShopData";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { SectionHeading } from "@/components/main/home/SectionHeading";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export function FeaturedCategories({ title = "Shop by Category" }: { title?: string }) {
  const { data: categories = [], isLoading } = useCategories();
  const { ref, isVisible } = useScrollReveal();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (
      !carouselApi ||
      categories.length <= 5 ||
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
  }, [carouselApi, categories.length, isPaused]);

  if (!isLoading && categories.length === 0) return null;

  return (
    <section ref={ref} className="section-padding relative overflow-hidden">
      <div className="container-shop relative">
        <SectionHeading title={title} isVisible={isVisible} />

        {isLoading ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="min-w-0 animate-pulse">
                  <div className="aspect-[3/4] bg-muted" />
                </div>
              ))}
            </div>
            ) : (
            <Carousel
              aria-label={title}
              opts={{
                align: "start",
                direction: "ltr",
                loop: categories.length > 5,
                slidesToScroll: 1,
              }}
              setApi={setCarouselApi}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
                <CarouselContent className="-ml-2.5 sm:-ml-3">
                  {categories.map((category, index) => (
                    <CarouselItem
                      key={category.id}
                      className="basis-1/2 pl-2.5 sm:basis-1/3 sm:pl-3 md:basis-1/4 lg:basis-1/5"
                    >
                      <Link
                        href={`/shop?category=${category.slug}`}
                        className={`group block min-w-0 reveal-scale stagger-${(index % 5) + 1} ${isVisible ? "reveal-visible" : ""
                          }`}
                      >
                        <div className="relative aspect-[3/4] overflow-hidden bg-secondary/30">
                          {category.image ? (
                            <Image
                              src={category.image}
                              alt={category.name}
                              fill
                              loading="lazy"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                            />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
                          )}
                          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/85" />
                          <h3 className="absolute inset-x-3.5 bottom-3 truncate font-serif text-lg font-normal tracking-wide text-white drop-shadow-sm transition-transform duration-300 group-hover:translate-x-0.5 sm:text-xl">
                            {category.name}
                          </h3>
                        </div>
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
            </Carousel>
        )}
          </div>
    </section >
  );
}
