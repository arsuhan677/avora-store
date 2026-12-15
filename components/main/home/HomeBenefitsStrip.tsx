"use client";

import { Banknote, Headset, RotateCcw, Truck } from "lucide-react";
import { useStoreSettings } from "@/hooks/useStoreSettings";

const BENEFITS = [
  {
    icon: Truck,
    title: "Free Shipping",
    detail: "On orders over ৳500",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    detail: "7-day return policy",
  },
  {
    icon: Banknote,
    title: "Cash on Delivery",
    detail: "Pay on delivery",
  },
  {
    icon: Headset,
    title: "Customer Support",
    detail: "Help with your order",
  },
];

export function HomeBenefitsStrip() {
  const { data: storeSettings } = useStoreSettings();
  const shippingDetail =
    storeSettings?.topbar_text
      ?.replace(/^free shipping\s*/i, "")
      .trim() || "On orders over ৳500";

  const benefits = BENEFITS.map((benefit, index) =>
    index === 0 ? { ...benefit, detail: shippingDetail } : benefit,
  );

  return (
    <section
      aria-label="Store benefits"
      className="w-full px-3 pb-4 sm:px-5 sm:pb-6 lg:px-8"
    >
      <div className="container-shop">
        <div className="grid grid-cols-2 divide-x divide-y divide-border/70 overflow-hidden rounded-lg border border-border/70 bg-card shadow-sm sm:grid-cols-4 sm:divide-y-0">
          {benefits.map(({ icon: Icon, title, detail }) => (
            <div
              key={title}
              className="flex items-center gap-2.5 px-3 py-3 sm:justify-center sm:px-3 md:gap-3 md:px-4"
            >
              <Icon
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-brand-forest sm:h-[18px] sm:w-[18px]"
                strokeWidth={1.8}
              />
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold leading-tight text-foreground sm:text-xs">
                  {title}
                </p>
                <p className="mt-1 truncate text-[10px] leading-tight text-muted-foreground sm:text-[11px]">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
