"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { ArrowUpRight, Clock3, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export function VisitOurCafeSection() {
  const { t } = useSiteSettings();
  const { data: storeSettings, isLoading } = useStoreSettings();

  const storeName = storeSettings?.store_name?.trim() || "Our Coffee House";
  const storeAddress = storeSettings?.store_address?.trim() || "";
  const storeCity = storeSettings?.store_city?.trim() || "";
  const postalCode = storeSettings?.store_postal_code?.trim() || "";
  const phone = storeSettings?.store_phone?.trim() || "";
  const openingHours = storeSettings?.contact_hours?.trim() || "";
  const addressParts = [storeAddress, storeCity, postalCode].filter(
    (part) => part.length > 0,
  );
  const address = addressParts
    .filter((part, index) =>
      !addressParts
        .slice(0, index)
        .some((existing) =>
          existing.toLocaleLowerCase().includes(part.toLocaleLowerCase()),
        ),
    )
    .join(", ");
  const mapSource = address
    ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`
    : storeSettings?.contact_map_embed?.trim() || "";
  const directionsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : "";

  return (
    <section
      aria-busy={isLoading}
      className="relative overflow-hidden bg-brand-cream py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 -top-40 h-[28rem] w-[28rem] rounded-full border border-brand-gold/20"
      />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16 lg:px-8">
        <div className="max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-forest sm:text-xs">
            <MapPin className="h-3.5 w-3.5 text-brand-gold-dark" />
            {t("coffee.visit.eyebrow")}
          </p>
          <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
            {t("coffee.visit.title")}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-brand-muted sm:text-base">
            {t("coffee.visit.description").replace("{{storeName}}", storeName)}
          </p>

          <div className="mt-8 space-y-3">
            {address && (
              <div className="flex items-start gap-4 rounded-2xl border border-brand-forest/10 bg-white/75 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-forest">
                    {t("coffee.visit.findCafe")}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-brand-muted">
                    {address}
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {openingHours && (
                <div className="flex items-start gap-3 rounded-2xl border border-brand-forest/10 bg-white/75 p-4">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold-dark" />
                  <div>
                    <p className="text-xs font-bold text-brand-forest">
                      {t("coffee.visit.openingHours")}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-brand-muted">
                      {openingHours}
                    </p>
                  </div>
                </div>
              )}
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="flex items-start gap-3 rounded-2xl border border-brand-forest/10 bg-white/75 p-4 transition-colors hover:border-brand-gold/60"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold-dark" />
                  <span>
                    <span className="block text-xs font-bold text-brand-forest">
                      {t("coffee.visit.callCafe")}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-brand-muted">
                      {phone}
                    </span>
                  </span>
                </a>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-semibold text-brand-forest transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-gold-light"
              >
                {t("coffee.visit.directions")}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-brand-forest/15 bg-white/70 px-5 py-3 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-forest/40 hover:bg-white"
            >
              {t("coffee.visit.contactReservations")}
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-brand-forest/10 bg-white p-2.5 shadow-[0_24px_60px_rgba(16,44,36,0.12)] sm:p-3">
          {mapSource ? (
            <iframe
              title={`${storeName} location map`}
              src={mapSource}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[300px] w-full rounded-[1.5rem] border-0 sm:h-[360px] lg:h-[420px]"
            />
          ) : (
            <div className="flex h-[300px] flex-col items-center justify-center rounded-[1.5rem] bg-brand-forest-deep px-6 text-center text-white sm:h-[360px] lg:h-[420px]">
              <MapPin className="h-8 w-8 text-brand-gold" />
              <p className="mt-4 text-lg font-semibold">
                {t("coffee.visit.comeVisit")}
              </p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-white/65">
                {t("coffee.visit.locationMissing")}
              </p>
            </div>
          )}
          {address && (
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl border border-white/50 bg-white/95 p-3 shadow-lg backdrop-blur sm:bottom-6 sm:left-6 sm:right-6 sm:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-brand-forest">
                  {storeName}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-brand-muted">
                  {address}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
