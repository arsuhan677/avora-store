"use client";

import { ProductCard } from "@/components/main/products/ProductCard";
import { Category, Product } from "@/hooks/useShopData";
import { SectionHeading } from "@/components/main/home/SectionHeading";
import { useScrollReveal } from "@/hooks/useScrollReveal";

type DisplayProduct = Product & { category?: Category | null };

interface ProductGridSectionProps {
  title: string;
  href: string;
  products: DisplayProduct[];
  isLoading?: boolean;
}

export function ProductGridSection({
  title,
  href,
  products,
  isLoading = false,
}: ProductGridSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const visibleProducts = products.slice(0, 10);

  if (!isLoading && visibleProducts.length === 0) return null;

  return (
    <section ref={ref} className="section-padding">
      <div className="container-shop">
        <SectionHeading title={title} viewAllHref={href} isVisible={isVisible} />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5">
          {isLoading
            ? Array.from({ length: 10 }, (_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="aspect-square rounded-md bg-muted" />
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
      </div>
    </section>
  );
}
