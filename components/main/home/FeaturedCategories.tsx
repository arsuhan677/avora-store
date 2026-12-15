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
      categories.length <= 7 ||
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
    <section ref={ref} className="section-padding">
      <div className="container-shop">
        <SectionHeading title={title} isVisible={isVisible} />

        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4 lg:grid-cols-7">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="min-w-0 animate-pulse">
                <div className="aspect-square rounded-2xl bg-muted" />
                <div className="mx-auto mt-3 h-4 w-20 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <Carousel
            aria-label={title}
            opts={{
              align: "start",
              direction: "ltr",
              loop: categories.length > 7,
              slidesToScroll: 1,
            }}
            setApi={setCarouselApi}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <CarouselContent className="-ml-3 sm:-ml-4">
              {categories.map((category, index) => (
                <CarouselItem
                  key={category.id}
                  className="basis-1/2 pl-3 sm:basis-1/3 sm:pl-4 md:basis-1/4 lg:basis-[calc(14.2857%-2.2857px)]"
                >
                  <Link
                    href={`/shop?category=${category.slug}`}
                    className={`group min-w-0 reveal-scale stagger-${(index % 7) + 1} ${
                      isVisible ? "reveal-visible" : ""
                    }`}
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl border border-border/70 bg-secondary/30 shadow-sm transition-all duration-500 group-hover:-translate-y-1 group-hover:border-accent/50 group-hover:shadow-xl">
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          loading="lazy"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-secondary to-muted" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-80" />
                    </div>
                    <h3 className="mt-3 truncate px-1 text-center text-sm font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent md:text-base">
                      {category.name}
                    </h3>
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        )}
      </div>
    </section>
  );
}
