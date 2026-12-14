"use client";

import { ArrowRight, Check, CheckCircle2, Copy } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export default function OrderSuccessPage() {
  const { t } = useSiteSettings();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "ORD-N/A";
  const [copied, setCopied] = useState(false);

  const handleCopyOrderId = () => {
    if (orderId && orderId !== "ORD-N/A") {
      navigator.clipboard.writeText(orderId);
      setCopied(true);
      toast.success(t("order.orderIdCopied"));
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-[85vh] bg-brand-cream text-brand-forest pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-brand-forest/10 shadow-[0_20px_50px_rgba(16,44,36,0.08)] p-8 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-forest text-brand-gold flex items-center justify-center shadow-md">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-forest tracking-tight">
            {t("order.orderConfirmed")}
          </h1>
          <p className="text-sm text-brand-muted/85 leading-relaxed">
            {t("order.confirmedMessage")}
          </p>
        </div>

        <div className="rounded-2xl bg-brand-cream border border-brand-forest/12 p-4 space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-brand-gold-dark">
            {t("order.reference")}
          </span>
          <div className="flex items-center justify-center gap-2.5">
            <span className="text-xl font-bold tracking-wider text-brand-forest font-mono">
              {orderId}
            </span>
            <button
              type="button"
              onClick={handleCopyOrderId}
              aria-label={t("order.copyOrderId")}
              className="w-8 h-8 rounded-lg bg-white border border-brand-forest/15 text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-brand-cream hover:bg-brand-gold text-brand-forest border border-brand-forest/15 px-6 py-3 text-sm font-semibold transition-colors"
          >
            {t("order.backToHome")}
          </Link>
          <Link
            href="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-6 py-3 text-sm font-semibold transition-colors shadow-sm"
          >
            <span>{t("order.browseMenu")}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
