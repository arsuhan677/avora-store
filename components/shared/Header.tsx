"use client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { Menu, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "shop", href: "/shop" },
  { key: "story", href: "/about" },
  { key: "contact", href: "/contact" },
];

export function Header() {
  const { data: storeSettings, isLoading } = useStoreSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useSiteSettings();
  const { totalItems } = useCart();

  const storeName = storeSettings?.store_name || "Restaurant";
  const storeLogo = storeSettings?.store_logo || "";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-white/95 text-brand-forest shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[75px] lg:px-7">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          {isLoading ? (
            <div className="h-14 w-24 shrink-0 animate-pulse rounded-sm bg-muted sm:h-16 sm:w-[120px]" />
          ) : storeLogo ? (
            <div className="relative h-14 w-24 shrink-0 sm:h-16 sm:w-[120px]">
              <Image
                src={storeLogo}
                alt={storeName}
                fill
                sizes="(max-width: 640px) 96px, 120px"
                className="object-contain object-left"
              />
            </div>
          ) : (
            <span className="text-lg font-medium uppercase tracking-[0.3em] text-brand-forest">
              {storeName}
            </span>
          )}
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex xl:gap-12">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.key === "shop" && pathname === "/shop");
            return (
              <Link
                key={link.key}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-[15px] font-bold uppercase transition-colors hover:text-accent ${active ? "text-accent underline decoration-accent decoration-2 underline-offset-8" : "text-brand-forest"
                  }`}
              >
                {t(link.key)}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-4 lg:flex">
          <Link
            href="/checkout"
            aria-label={`Shopping cart, ${totalItems} items`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-brand-forest transition-colors hover:bg-brand-forest/5 hover:text-accent"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </Link>
          <Link
            href="/checkout"
            className="flex h-[46px] items-center justify-center bg-accent px-6 text-[13px] font-semibold uppercase tracking-[0.2em] text-accent-foreground transition-colors hover:bg-accent/90"
          >
            {t("reservation")}
          </Link>
        </div>

        <div className="lg:hidden">
          <div className="flex items-center gap-2">
            <Link
              href="/checkout"
              aria-label={`Shopping cart, ${totalItems} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-brand-forest transition-colors hover:bg-brand-forest/5 hover:text-accent"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-brand-forest hover:bg-brand-forest/5 hover:text-accent" aria-label="Open menu">
                  <Menu className="size-6" strokeWidth={2.5} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[85vw] max-w-xs border-border bg-white text-brand-forest">
                <div className="flex flex-col gap-5 pt-8">
                  <div className="flex flex-col gap-5 px-5">
                    {NAV_LINKS.map((link) => (
                      <SheetClose asChild key={link.key}>
                        <Link href={link.href} className="rounded-lg px-2 py-2 text-base font-semibold uppercase tracking-wide text-brand-forest transition-colors hover:bg-secondary hover:text-accent">
                          {t(link.key)}
                        </Link>
                      </SheetClose>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-col gap-4 border-t border-border pt-5">
                    <SheetClose asChild>
                      <Link href="/checkout" className="bg-accent px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.2em] text-accent-foreground hover:bg-accent/90">
                        {t("reservation")}
                      </Link>
                    </SheetClose>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
