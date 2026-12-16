"use client";
import React from "react";
import dynamic from "next/dynamic";
import { FeaturedCategories } from "@/components/main/home/FeaturedCategories";
import { HeroSlider } from "@/components/main/home/HeroSlider";
import { HomeBenefitsStrip } from "@/components/main/home/HomeBenefitsStrip";
import { ProductGridSection } from "@/components/main/home/ProductGridSection";
import { SaleCountdownBanner, type SaleBannerSettings } from "@/components/main/home/SaleCountdownBanner";
import { PromoCardsSection } from "@/components/main/home/PromoCardsSection";
import { RevealSection } from "@/components/main/home/RevealSection";
import { HomepageSection } from "@/hooks/useHomePageTemplates";
import { SliderSlide, useBestSellers, useNewArrivals } from "@/hooks/useShopData";

// const BestSellers = dynamic(() => import("@/components/main/home/BestSellers").then((m) => m.BestSellers));
const CustomerReviews = dynamic(() => import("@/components/main/home/CustomerReviews").then((m) => m.CustomerReviews));
// const FeaturedProducts = dynamic(() => import("@/components/main/home/FeaturedProducts").then((m) => m.FeaturedProducts));
const PromoBanners = dynamic(() => import("@/components/main/home/PromoBanners").then((m) => m.PromoBanners));
const PromoOffers = dynamic(() => import("@/components/main/home/PromoOffers").then((m) => m.PromoOffers));

function NewArrivalsSection({ section }: { section: HomepageSection }) {
  const { data: newArrivals = [], isLoading } = useNewArrivals();
  return (
    <ProductGridSection
      title={section.title || "New Arrivals"}
      href="/shop?filter=new"
      products={newArrivals}
      isLoading={isLoading}
    />
  );
}

function BestSellersSection({ section }: { section: HomepageSection }) {
  const { data: bestSellers = [], isLoading } = useBestSellers();
  return (
    <ProductGridSection
      title={section.title || "Best Sellers"}
      href="/shop?filter=bestsellers"
      products={bestSellers}
      isLoading={isLoading}
      layout="carousel"
    />
  );
}

export function DefaultHomepage({
  sections,
  initialSlides,
}: {
  sections: HomepageSection[];
  initialSlides?: SliderSlide[];
}) {
  const SECTION_COMPONENTS: Record<
    string,
    React.ComponentType<{ section: HomepageSection }>
  > = {
    hero_slider: () => (
      <>
        <HeroSlider initialSlides={initialSlides} />
        <HomeBenefitsStrip />
      </>
    ),
    featured_categories: ({ section }) => (
      <FeaturedCategories title={section.title || "Shop by Category"} />
    ),
    // featured_products: () => <FeaturedProducts />,
    // best_sellers: () => <BestSellers />,
    // customer_reviews: () => <CustomerReviews />,
    new_arrivals: NewArrivalsSection,
    best_sellers: BestSellersSection,
  };

  // Only allow specified sections and prevent duplicates
  const seen = new Set<string>();
  const allowedSections = sections.filter((section) => {
    const allowedTypes = [
      "hero_slider",
      "featured_categories",
      "featured_products",
      "new_arrivals",
      "best_sellers",
      "customer_reviews",
    ];
    if (!allowedTypes.includes(section.section_type)) return false;
    if (seen.has(section.section_type)) return false;
    seen.add(section.section_type);
    return true;
  }).sort((a, b) => {
    const priority: Record<string, number> = {
      hero_slider: 0,
      featured_categories: 1,
      new_arrivals: 2,
      best_sellers: 3,
    };
    return (
      (priority[a.section_type] ?? 4) - (priority[b.section_type] ?? 4) ||
      a.sort_order - b.sort_order
    );
  });
  const hasFeaturedCategories = allowedSections.some(
    (section) => section.section_type === "featured_categories",
  );

  const saleBannerSection = sections.find(
    (s) =>
      (s.section_type === "sale_banner" || s.section_type === "visual_hero") &&
      s.is_active !== false
  );

  return (
    <>
      {allowedSections.map((section) => {
        const Component = SECTION_COMPONENTS[section.section_type];
        const content = Component ? (
          <Component key={section.id} section={section} />
        ) : null;

        return (
          <React.Fragment key={section.id}>
            {content}
            {section.section_type === "new_arrivals" && (
              <SaleCountdownBanner
                settings={
                  (saleBannerSection?.settings as SaleBannerSettings) ||
                  (section.settings as SaleBannerSettings) ||
                  {}
                }
              />
            )}
          </React.Fragment>
        );
      })}
      {hasFeaturedCategories && (
        <>
          <PromoCardsSection />
          <RevealSection>
            <CustomerReviews />
          </RevealSection>
          <RevealSection>
          </RevealSection>
        </>
      )}
    </>
  );
}
