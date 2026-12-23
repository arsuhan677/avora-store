"use client";

import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

export function Footer() {
  const { t } = useSiteSettings();
  const { data: storeSettings } = useStoreSettings();

  const footerLinks = {
    quickLinks: [
      { name: t("nav.home"), href: "/" },
      { name: t("nav.menu"), href: "/shop" },
      { name: t("footer.aboutUs") || "About Us", href: "/about" },
      { name: t("nav.contact") || "Contact", href: "/contact" },
    ],
    information: [
      // { name: "Track Your Order", href: "/track-order" },
      { name: t("nav.faq") || "FAQ", href: "/faq" },
      { name: t("footer.privacyPolicy"), href: "/privacy" },
      { name: t("footer.termsConditions"), href: "/terms" },
    ],
  };

  // Build social links dynamically from database settings
  const socialLinks = [];
  if (storeSettings?.facebook_url) {
    socialLinks.push({
      name: "Facebook",
      href: storeSettings.facebook_url,
      icon: FaFacebook,
    });
  }
  if (storeSettings?.instagram_url) {
    socialLinks.push({
      name: "Instagram",
      href: storeSettings.instagram_url,
      icon: FaInstagram,
    });
  }
  if (storeSettings?.twitter_url) {
    socialLinks.push({
      name: "Twitter",
      href: storeSettings.twitter_url,
      icon: FaTwitter,
    });
  }
  if (storeSettings?.youtube_url) {
    socialLinks.push({
      name: "YouTube",
      href: storeSettings.youtube_url,
      icon: FaYoutube,
    });
  }

  if (socialLinks.length === 0) {
    socialLinks.push(
      { name: "Facebook", href: "#", icon: FaFacebook },
      { name: "Instagram", href: "#", icon: FaInstagram }
    );
  }

  const storeName = storeSettings?.store_name || "Coffee House";
  const storeLogo = storeSettings?.store_logo || "";
  const storeTagline =
    storeSettings?.store_tagline ||
    "We've been brewing award-winning coffees and crafting memorable moments following our passion for quality.";
  const storePhone = storeSettings?.store_phone || "+880 1740-707069";
  const storeEmail = storeSettings?.store_email || "hello@coffeehouse.com";
  const storeAddress =
    storeSettings?.store_address ||
    "2nd Floor, House # 25, Block # H, Road # 11";

  return (
    <footer className="w-full border-t border-border bg-white text-brand-forest">
      <div className="container-shop py-14 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1: Logo & Tagline */}
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              {storeLogo ? (
                <Image
                  src={storeLogo}
                  alt={storeName}
                  width={140}
                  height={40}
                  style={{ width: "auto" }}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <span className="text-2xl font-bold tracking-tight text-brand-forest">
                  {storeName}
                </span>
              )}
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {storeTagline}
            </p>
          </div>

          {/* Quick Links & Information (flex row on mobile) */}
          <div className="flex gap-10 md:contents">
            {/* Column 2: Quick Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-forest mb-5">
                {t("footer.quickLinks")}
              </h3>
              <ul className="space-y-3">
                {footerLinks.quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Information */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-forest mb-5">
                {t("footer.information")}
              </h3>
              <ul className="space-y-3">
                {footerLinks.information.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Column 4: Contact & Follow Us */}
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-forest mb-5">
                {t("footer.contactUs")}
              </h3>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {storePhone && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
                    <a
                      href={`tel:${storePhone}`}
                      className="hover:text-accent transition-colors"
                    >
                      {storePhone}
                    </a>
                  </li>
                )}
                {storeEmail && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
                    <a
                      href={`mailto:${storeEmail}`}
                      className="hover:text-accent transition-colors break-all"
                    >
                      {storeEmail}
                    </a>
                  </li>
                )}
                {storeAddress && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
                    <span>{t("checkout.address")}: {storeAddress}</span>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-forest mb-3.5">
                {t("footer.followUs")}
              </h3>
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-brand-forest hover:border-accent hover:text-accent transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-secondary/60 border-t border-border py-4">
        <div className="container-shop text-center">
          <p className="text-xs text-muted-foreground">
            Copyright &copy; {new Date().getFullYear()}. {t("footer.allRightsReserved")}.{" "}
            {storeName}.
          </p>
        </div>
      </div>
    </footer>
  );
}
