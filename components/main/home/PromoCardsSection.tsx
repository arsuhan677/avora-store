"use client";

import { useActiveTemplate, useTemplateSections } from "@/hooks/useHomePageTemplates";
import Image from "next/image";
import Link from "next/link";

export interface PromoCardItem {
  id: string;
  image: string;
  title: string;
  description: string;
  href: string;
  is_active: boolean;
}

export function PromoCardsSection() {
  const { data: activeTemplate } = useActiveTemplate();
  const { data: sections = [] } = useTemplateSections(activeTemplate?.id);

  const targetSection =
    sections.find((section) => Array.isArray(section.settings_json?.promo_cards)) ||
    sections.find((section) => section.section_type === "featured_products");
  const savedCards = targetSection?.settings_json?.promo_cards;
  const cards = Array.isArray(savedCards)
    ? (savedCards as PromoCardItem[])
        .filter(
          (card) =>
            card?.is_active !== false &&
            typeof card?.image === "string" &&
            card.image.trim().length > 0,
        )
        .slice(0, 3)
    : [];

  if (cards.length === 0) return null;

  return (
    <section aria-label="Featured collections" className="section-padding">
      <div className="container-shop grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {cards.map((card) => {
          const content = (
            <>
              <Image
                src={card.image}
                alt={card.title || "Featured collection"}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent transition-colors group-hover:from-black/75"
              />
              <span className="absolute inset-y-0 left-0 flex max-w-[85%] flex-col justify-center p-4 text-white sm:p-5 lg:p-6">
                {card.title && (
                  <span className="text-lg font-bold uppercase leading-tight tracking-wide sm:text-xl lg:text-2xl">
                    {card.title}
                  </span>
                )}
                {card.description && (
                  <span className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/85 sm:text-sm">
                    {card.description}
                  </span>
                )}
              </span>
            </>
          );
          const className =
            "group relative block aspect-[2.4/1] overflow-hidden rounded-xl bg-muted shadow-sm";

          return card.href ? (
            <Link
              key={card.id}
              href={card.href}
              className={className}
              aria-label={card.title || "Explore featured collection"}
            >
              {content}
            </Link>
          ) : (
            <div key={card.id} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}
