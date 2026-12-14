"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { getSidebarItems } from "@/lib/permission";
import { ChevronLeft, ChevronRight, Coffee } from "lucide-react";

interface Props {
  collapsed?: boolean;
  closeSidebar?: () => void;
  onToggleCollapse?: () => void;
}

export function AdminSidebar({
  collapsed = false,
  closeSidebar,
  onToggleCollapse,
}: Props) {
  const pathname = usePathname();
  const sidebarItems = getSidebarItems("admin");

  const sections = ["Main", "Store", "System"] as const;

  return (
    <aside
      className={`
      h-full
      w-full
      border-r border-white/10
      bg-brand-forest
      flex
      flex-col
      text-white
      transition-[width] duration-300
    `}
    >
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
          collapsed ? "justify-center gap-1 px-1.5" : "justify-between gap-3 px-4"
        }`}
      >
        <div className={`flex min-w-0 items-center ${collapsed ? "" : "gap-3"}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gold text-brand-forest">
            <Coffee className="h-5 w-5" />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold tracking-[0.12em] text-white">
                STORE ADMIN
              </h2>
              <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.16em] text-brand-gold-light/75">
                Coffee house
              </p>
            </div>
          )}
        </div>
        {onToggleCollapse && (
          <button
            type="button"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            onClick={onToggleCollapse}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      <div
        className={`flex-1 overflow-y-auto scrollbar-none ${
          collapsed ? "px-2 py-3" : "p-4"
        }`}
      >
        {sections.map((section, sectionIndex) => {
          const items = sidebarItems.filter((i) => i.section === section);
          if (items.length === 0) return null;
          return (
            <div key={section} className={collapsed ? "mb-3" : ""}>
              {collapsed ? (
                sectionIndex > 0 && (
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-3 mt-4 h-px w-8 bg-white/15"
                  />
                )
              ) : (
                <p className="mb-3 mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light/65 first:mt-2">
                  {section}
                </p>
              )}

              <nav
                aria-label={section}
                className={collapsed ? "space-y-2" : "space-y-1"}
              >
                {items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-label={collapsed ? item.name : undefined}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? item.name : undefined}
                      onClick={() => closeSidebar?.()}
                      className={`
                        flex
                        items-center
                        rounded-xl
                        text-sm
                        font-medium
                        transition-all
                        ${
                          collapsed
                            ? "mx-auto h-11 w-11 justify-center p-0"
                            : "gap-3 px-4 py-2.5"
                        }

                        ${
                          active
                            ? "bg-brand-gold text-brand-forest shadow-sm"
                            : "text-white/75 hover:bg-white/[0.08] hover:text-white"
                        }
                      `}
                    >
                      <Icon className="h-[18px] w-[18px]" />

                      {!collapsed && <span className="truncate">{item.name}</span>}

                      {active && !collapsed && (
                        <ChevronRight className="ml-auto h-4 w-4" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

    </aside>
  );
}
