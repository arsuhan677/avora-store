"use client";

import { useEffect, useState } from "react";
import { ProductCard } from "@/components/main/products/ProductCard";
import { Category, Product } from "@/hooks/useShopData";
import { SectionHeading } from "@/components/main/home/SectionHeading";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

type DisplayProduct = Product & { category?: Category | null };

interface ProductGridSectionProps {
  title: string;
  href: string;
  products: DisplayProduct[];
  isLoading?: boolean;
  layout?: "grid" | "carousel";
}

export function ProductGridSection({
  title,
  href,
  products,
  isLoading = false,
  layout = "grid",
}: ProductGridSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [isPaused, setIsPaused] = useState(false);

  const visibleProducts = layout === "carousel" ? products : products.slice(0, 10);

  useEffect(() => {
    if (
      layout !== "carousel" ||
      !carouselApi ||
      visibleProducts.length <= 5 ||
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
  }, [layout, carouselApi, visibleProducts.length, isPaused]);

  if (!isLoading && visibleProducts.length === 0) return null;

  return (
    <section ref={ref} className="section-padding">
      <div className="container-shop">
        <SectionHeading title={title} viewAllHref={href} isVisible={isVisible} />

        {layout === "carousel" ? (
          isLoading ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-[10/11] rounded-xl bg-muted" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-muted" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : (
            <Carousel
              aria-label={title}
              opts={{
                align: "start",
                direction: "ltr",
                loop: visibleProducts.length > 5,
                slidesToScroll: 1,
              }}
              setApi={setCarouselApi}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <CarouselContent className="-ml-3 md:-ml-4">
                {visibleProducts.map((product, index) => (
                  <CarouselItem
                    key={product.id}
                    className="basis-1/2 pl-3 md:basis-1/4 md:pl-4 lg:basis-1/5"
                  >
                    <div
                      className={`h-full stagger-${(index % 5) + 1} ${
                        isVisible ? "reveal-visible" : "reveal-base"
                      }`}
                    >
                      <ProductCard product={product} />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          )
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5">
            {isLoading
              ? Array.from({ length: 10 }, (_, index) => (
                  <div key={index} className="animate-pulse">
                    <div className="aspect-[10/11] rounded-xl bg-muted" />
                    <div className="mt-3 h-3 w-2/3 rounded bg-muted" />
                    <div className="mt-2 h-3 w-1/3 rounded bg-muted" />
                  </div>
                ))
              : visibleProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className={`stagger-${index + 1} ${
                      isVisible ? "reveal-visible" : "reveal-base"
                    }`}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
          </div>
        )}
      </div>
    </section>
  );
}
