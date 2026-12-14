"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import { AdminHeader } from "./Header";
import { AdminSidebar } from "./Sidebar";
import { EntryLoader } from "@/components/shared/EntryLoader";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface Props {
  children: ReactNode;
}

export function AdminLayout({ children }: Props) {
  const [open, setOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, isStaff, isLoading, authError, userRole, signOut } = useAuth();
  const isLoginPage =
    pathname === "/admin/login" || pathname === "/admin/register";

  useEffect(() => {
    const shouldApplyAdminTheme =
      !isLoginPage && !isLoading && !!user && (isAdmin || isStaff);
    document.body.classList.toggle(
      "admin-theme-active",
      shouldApplyAdminTheme,
    );

    return () => document.body.classList.remove("admin-theme-active");
  }, [isAdmin, isLoading, isLoginPage, isStaff, user]);

  useEffect(() => {
    if (!isLoading && !isLoginPage) {
      if (!user) {
        router.replace("/admin/login");
      } else if (!isAdmin && !isStaff) {
        if (pathname !== "/admin") {
          router.replace("/admin");
        }
      }
    }
  }, [user, isAdmin, isStaff, isLoading, isLoginPage, pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isLoading) {
    return <EntryLoader target="dashboard" keepUntilUnmount />;
  }

  if (!user) {
    return null;
  }

  if (authError && !userRole) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <p className="max-w-lg text-sm text-muted-foreground">
          Unable to verify your account role: {authError}
        </p>
        <Button
          variant="outline"
          onClick={async () => {
            await signOut();
            router.replace("/admin/login");
          }}
        >
          Sign out and try again
        </Button>
      </div>
    );
  }

  // Render simplified Customer Portal layout if authenticated but not admin/staff
  if (!isAdmin && !isStaff) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-foreground">Customer Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-sm text-muted-foreground">{user.email}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await signOut();
                router.replace("/admin/login");
              }}
              className="text-red-500 hover:text-red-600 hover:bg-red-50/50 border-red-200 cursor-pointer"
            >
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-6xl mx-auto w-full">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-brand-cream">
      {/* Desktop Sidebar */}
      <div
        className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:flex ${
          sidebarCollapsed ? "w-20" : "w-[280px]"
        }`}
      >
        <AdminSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
      </div>

      <div className="flex flex-col flex-1 min-w-0 min-h-screen">
        <Sheet open={open} onOpenChange={setOpen}>
          <AdminHeader onMenuClick={() => setOpen(true)} />
          <SheetContent
            side="left"
            className="w-[280px] border-white/10 bg-brand-forest p-0 text-white lg:hidden"
          >
            <AdminSidebar closeSidebar={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
