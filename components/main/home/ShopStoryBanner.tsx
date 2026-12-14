"use client";

import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";
import { useMemo } from "react";

export interface ShopStoryBannerData {
  image: string;
  title: string;
  description: string;
  is_active: boolean;
}

export function ShopStoryBanner() {
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [] } = useTemplateSections(activeTemplate?.id);

  const bannerData = useMemo(() => {
    const targetSection =
      sections.find((s) => s.settings_json?.shop_story_banner) ||
      sections.find((s) => s.section_type === "featured_products");

    const raw = targetSection?.settings_json?.shop_story_banner as
      | ShopStoryBannerData
      | undefined;

    if (!raw || raw.is_active === false || !raw.image?.trim()) return null;
    return raw;
  }, [sections]);

  if (!bannerData) return null;

  return (
    <section className="relative mb-12 flex min-h-[380px] w-full items-center justify-center overflow-hidden bg-brand-forest-deep sm:min-h-[420px] md:mb-16 md:min-h-[480px]">
      {/* Background Shop Image */}
      <img
        src={bannerData.image}
        alt={bannerData.title || "Our Coffee Shop"}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Dark Overlay for Readability */}
      <div className="absolute inset-0 bg-brand-forest-deep/65" />

      {/* Centered Content */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 py-16 text-center text-white">
        {bannerData.title && (
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-wide mb-4 drop-shadow-sm">
            {bannerData.title}
          </h2>
        )}
        {bannerData.description && (
          <p className="text-sm sm:text-base md:text-lg text-white/90 leading-relaxed max-w-2xl mx-auto">
            {bannerData.description}
          </p>
        )}
      </div>
    </section>
  );
}
