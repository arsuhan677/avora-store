"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { EntryLoader } from "./EntryLoader";
import { MobileBottomNav } from "./MobileBottomNav";

const Footer = dynamic(() => import("./Footer").then((m) => m.Footer));
const WhatsAppFloatingButton = dynamic(() => import("@/components/main/WhatsAppFloatingButton").then((m) => m.WhatsAppFloatingButton));

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isAdmin =
    pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  return (
    <div className={`min-h-screen flex flex-col ${isAdmin ? "" : "storefront-theme"}`}>
      {pathname === "/" && <EntryLoader target="home" />}
      {!isAdmin && <Header />}
      <main className="flex-1">{children}</main>
      {!isAdmin && <WhatsAppFloatingButton />}
      {!isAdmin && <Footer />}
      {!isAdmin && <MobileBottomNav />}
    </div>
  );
}
// Force Next.js re-evaluation of layout after removing TopBar
