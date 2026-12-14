"use client";

import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useSubmitContactMessage } from "@/hooks/useContactMessages";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FaFacebook, FaInstagram, FaYoutube } from "react-icons/fa";
import { toast } from "sonner";

const SUBJECT_SHORTCUTS = [
  { key: "tableReservation" },
  { key: "privateEvent" },
  { key: "wholesaleBeans" },
  { key: "feedback" },
];

function isGoogleMapsEmbedUrl(value: string) {
  try {
    const url = new URL(value);
    const isGoogleMapsHost = [
      "google.com",
      "www.google.com",
      "maps.google.com",
    ].includes(url.hostname);
    const isEmbedPath =
      (url.pathname.startsWith("/maps/") && url.pathname.includes("/embed")) ||
      (url.hostname === "maps.google.com" &&
        url.pathname === "/maps" &&
        url.searchParams.get("output") === "embed");

    return url.protocol === "https:" && isGoogleMapsHost && isEmbedPath;
  } catch {
    return false;
  }
}

export default function ContactPage() {
  const { data: storeSettings } = useStoreSettings();
  const { t } = useSiteSettings();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitContactMessage = useSubmitContactMessage();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleShortcutClick = (subjectVal: string) => {
    setFormData((prev) => ({ ...prev, subject: subjectVal }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await submitContactMessage.mutateAsync({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      toast.success(t("pages.contact.sentToast"), {
        description: t("pages.contact.sentDescription"),
      });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Failed to submit contact message:", error);
      toast.error(t("pages.contact.sendFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const storePhone = storeSettings?.store_phone || "+880 1234 567890";
  const storeEmail = storeSettings?.store_email || "hello@coffeehouse.com";
  const storeAddress = storeSettings?.store_address || "123 Cafe Street, Gulshan-1";
  const storeCity = storeSettings?.store_city || "Dhaka 1212, Bangladesh";
  const whatsappNumber = storeSettings?.whatsapp_number || "";
  const facebookUrl = storeSettings?.facebook_url || "";
  const instagramUrl = storeSettings?.instagram_url || "";
  const youtubeUrl = storeSettings?.youtube_url || "";
  const contactSubtitle =
    storeSettings?.contact_subtitle ||
    t("pages.contact.defaultSubtitle");
  const contactHours =
    storeSettings?.contact_hours || t("pages.contact.dailyHours");
  const contactMapEmbed = storeSettings?.contact_map_embed || "";

  const addressParts = [storeAddress, storeCity].filter(Boolean);
  const fullAddress = addressParts
    .filter((part, index) =>
      !addressParts
        .slice(0, index)
        .some((existing) =>
          existing.toLowerCase().includes(part.toLowerCase()),
        ),
    )
    .join(", ");
  const generatedMapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    fullAddress || "Dhaka",
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const configuredMapSrc = contactMapEmbed.trim();
  const mapSrc = isGoogleMapsEmbedUrl(configuredMapSrc)
    ? configuredMapSrc
    : generatedMapSrc;
  const mapExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fullAddress || "Dhaka"
  )}`;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-forest pb-20">
      <section className="relative isolate overflow-hidden bg-brand-forest-deep pt-28 pb-20 text-white sm:pt-32 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-36 -top-32 h-[32rem] w-[32rem] rounded-full border border-brand-gold/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 right-0 h-[34rem] w-[34rem] rounded-full bg-brand-gold/5 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:px-8">
          <div className="max-w-2xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              {t("pages.contact.badge")}
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {t("pages.contact.title")}
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              {contactSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/checkout"
                className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-bold text-brand-forest transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-gold-light"
              >
                {t("pages.about.bookTable")}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`tel:${storePhone}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-brand-gold/50 hover:bg-white/10"
              >
                <Phone className="h-4 w-4 text-brand-gold-light" />
                {t("pages.contact.callUs")}
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-3 rounded-[2.4rem] border border-brand-gold/20" />
            <div className="relative h-[280px] overflow-hidden rounded-[2rem] border border-white/10 bg-brand-forest sm:h-[360px]">
              <Image
                src="/images/coffee-feature/coffee-house-storefront.jpeg"
                alt={storeSettings?.store_name || t("pages.contact.cafeName")}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/90 via-brand-forest-deep/10 to-brand-forest-deep/10" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-brand-forest/45 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
                  <MapPin className="h-3 w-3 text-brand-gold-light" />
                  {t("pages.contact.cafeLocation")}
                </span>
                <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                  {storeSettings?.store_name || t("pages.contact.cafeName")}
                </h2>
                <p className="mt-1 max-w-md text-xs leading-5 text-white/75 sm:text-sm">
                  {fullAddress}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 -mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="group rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-[0_16px_40px_rgba(16,44,36,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 sm:p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-transform duration-300 group-hover:scale-105">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="mb-1 text-base font-bold text-brand-forest">{t("pages.contact.callUs")}</h2>
            <p className="mb-3 text-xs leading-5 text-brand-muted/75">
              {t("pages.contact.callDescription")}
            </p>
            <a
              href={`tel:${storePhone}`}
              className="text-sm font-bold text-brand-gold-dark hover:underline"
            >
              {storePhone}
            </a>
          </div>

          <div className="group rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-[0_16px_40px_rgba(16,44,36,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 sm:p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-transform duration-300 group-hover:scale-105">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mb-1 text-base font-bold text-brand-forest">{t("pages.contact.emailUs")}</h2>
            <p className="mb-3 text-xs leading-5 text-brand-muted/75">
              {t("pages.contact.emailDescription")}
            </p>
            <a
              href={`mailto:${storeEmail}`}
              className="text-sm font-bold text-brand-gold-dark hover:underline break-all"
            >
              {storeEmail}
            </a>
          </div>

          <div className="group rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-[0_16px_40px_rgba(16,44,36,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 sm:p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-forest text-brand-gold transition-transform duration-300 group-hover:scale-105">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="mb-1 text-base font-bold text-brand-forest">
              {t("pages.contact.openingHours")}
            </h2>
            <p className="mb-3 text-xs leading-5 text-brand-muted/75">
              {t("pages.contact.hoursDescription")}
            </p>
            <p className="text-sm font-bold text-brand-forest">{contactHours}</p>
          </div>
        </div>

        {/* Main 2-Column Section: Form + Location Map */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Send a Message / Reservation Form */}
          <div className="relative overflow-hidden rounded-3xl border border-brand-forest/10 bg-white p-6 shadow-[0_18px_50px_rgba(16,44,36,0.07)] sm:p-8 lg:col-span-7 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-gold/10 blur-3xl"
            />
            <div className="relative mb-7">
              <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
                <MessageCircle className="h-3.5 w-3.5" />
                {t("pages.contact.badge")}
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-brand-forest sm:text-3xl">
                {t("pages.contact.sendTitle")}
              </h2>
              <p className="mt-2 max-w-xl text-xs leading-6 text-brand-muted/80 sm:text-sm">
                {t("pages.contact.sendDescription")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("pages.contact.fullName")} <span className="text-brand-gold-dark">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    maxLength={120}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t("pages.contact.yourName")}
                    className="w-full rounded-xl border border-brand-forest/12 bg-brand-cream/60 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 transition-colors focus:border-brand-gold-dark focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-gold/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("pages.contact.email")} <span className="text-brand-gold-dark">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    maxLength={254}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-brand-forest/12 bg-brand-cream/60 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 transition-colors focus:border-brand-gold-dark focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-gold/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-forest mb-1.5">
                  {t("pages.contact.subject")} <span className="text-brand-gold-dark">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  required
                  maxLength={150}
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder={t("pages.contact.subjectPlaceholder")}
                  className="w-full rounded-xl border border-brand-forest/12 bg-brand-cream/60 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 transition-colors focus:border-brand-gold-dark focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-gold/15"
                />

                {/* Coffee Shop Quick Subject Pills */}
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {SUBJECT_SHORTCUTS.map((shortcut) => {
                    const translatedValue = t(`pages.contact.${shortcut.key}`);
                    const isSelected = formData.subject === translatedValue;
                    return (
                      <button
                        key={shortcut.key}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleShortcutClick(translatedValue)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs transition-all cursor-pointer ${
                          isSelected
                            ? "bg-brand-gold text-brand-forest border-brand-forest/60 font-semibold"
                            : "bg-brand-cream/70 text-brand-muted border-brand-forest/15 hover:bg-brand-cream"
                        }`}
                      >
                        {translatedValue}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-forest mb-1.5">
                  {t("pages.contact.message")} <span className="text-brand-gold-dark">*</span>
                </label>
                <textarea
                  name="message"
                  rows={4}
                  required
                  maxLength={5000}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("pages.contact.messagePlaceholder")}
                  className="w-full resize-none rounded-xl border border-brand-forest/12 bg-brand-cream/60 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 transition-colors focus:border-brand-gold-dark focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-gold/15"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-brand-forest px-8 py-4 text-sm font-semibold text-brand-gold shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-lg active:scale-[0.99] disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t("pages.contact.sending")}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{t("pages.contact.send")}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: Cafe Map & Address Card */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-brand-forest/10 bg-white shadow-[0_18px_50px_rgba(16,44,36,0.07)] lg:col-span-5">
            <div className="flex items-center gap-3 p-6 pb-4 sm:p-7 sm:pb-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold-dark">
                  {t("pages.contact.badge")}
                </p>
                <h2 className="mt-1 text-lg font-bold text-brand-forest sm:text-xl">
                  {t("pages.contact.cafeLocation")}
                </h2>
              </div>
            </div>

            <div className="relative h-[260px] w-full bg-brand-cream-soft sm:h-[320px]">
              <div
                aria-hidden="true"
                className="absolute inset-0 overflow-hidden bg-[#e9eee5]"
              >
                <div className="absolute -left-10 top-8 h-40 w-64 rotate-12 rounded-[35%] bg-emerald-100/70" />
                <div className="absolute right-8 top-[-35px] h-44 w-40 rounded-[45%] bg-emerald-100/60" />
                <div className="absolute -left-8 top-[44%] h-7 w-[115%] rotate-[-8deg] rounded-full border-y-2 border-[#d1d9cb] bg-white/90 shadow-sm" />
                <div className="absolute left-[30%] top-[-20%] h-[140%] w-6 rotate-[18deg] rounded-full border-x-2 border-[#d1d9cb] bg-white/90" />
                <div className="absolute left-[52%] top-[44%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-brand-gold text-brand-forest shadow-xl">
                  <MapPin className="h-5 w-5" />
                </div>
              </div>
              <iframe
                title={t("pages.contact.cafeLocation")}
                src={mapSrc}
                className="absolute inset-0 h-full w-full border-0 bg-transparent"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-forest/30 to-transparent" />
              <a
                href={mapExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-brand-gold px-4 py-2.5 text-xs font-bold text-brand-forest shadow-lg transition-transform hover:-translate-y-0.5"
              >
                {t("pages.contact.openMaps")}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-forest">
                    {storeSettings?.store_name || t("pages.contact.cafeName")}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted/85 mt-1 leading-relaxed">
                    {fullAddress}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-brand-forest/10 pt-5">
                {whatsappNumber ? (
                  <a
                    href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1fb855]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t("pages.contact.whatsapp")}</span>
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-brand-muted/75">
                    {t("pages.contact.followCafe")}
                  </span>
                )}

                <div className="flex items-center gap-2.5">
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaFacebook className="h-4 w-4" />
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaInstagram className="h-4 w-4" />
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      className="w-9 h-9 rounded-full bg-brand-cream text-brand-forest hover:bg-brand-gold flex items-center justify-center transition-colors"
                    >
                      <FaYoutube className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
