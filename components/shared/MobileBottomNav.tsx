"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Phone, User, Store } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useSiteSettings();

  if (pathname?.startsWith("/product")) {
    return null;
  }

  const navItems = [
    { name: "nav.home", href: "/", icon: Home },
    { name: "nav.shop", href: "/shop", icon: Store },
    { name: "nav.contact", href: "/contact", icon: Phone },
    { name: "nav.account", href: "/admin", icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border/40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] pb-safe">
      <nav className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname?.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`relative flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? "text-accent" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${isActive ? "fill-accent/20" : ""}`} />
              </div>
              <span className="text-[10px] font-medium leading-none">{t(item.name)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
