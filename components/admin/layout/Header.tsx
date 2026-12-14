"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import { useAdminOrderNotifications } from "@/hooks/useAdminOrderNotifications";
import { createClient } from "@/utils/supabase/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Bell,
  Coffee,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Store,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type UserRole = "admin" | "manager" | "order_handler";
const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  manager: "Manager",
  order_handler: "Order Handler",
};

export function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, userRole, signOut } = useAuth();
  const { formatCurrency } = useSiteSettings();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [orderToDelete, setOrderToDelete] = useState<{
    id: string;
    order_number: string;
  } | null>(null);
  const {
    data,
    isError,
    isFetching,
    refetch,
    markAsRead,
    unreadCount,
    readOrderIds,
  } = useAdminOrderNotifications();
  const pendingOrders = data?.orders ?? [];
  const handleLogout = async () => {
    await signOut();
    router.replace("/admin/login");
  };

  const deleteOrder = useMutation({
    mutationFn: async (orderId: string) => {
      const { data: deletedOrders, error } = await createClient()
        .from("orders")
        .delete()
        .eq("id", orderId)
        .select("id");

      if (error) throw error;
      if (!deletedOrders?.length) {
        throw new Error(
          "Permission denied. Only an administrator can delete orders.",
        );
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin-order-notifications"],
      });
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      setOrderToDelete(null);
      toast.success("Order deleted");
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete order: ${error.message}`);
    },
  });

  return (
    <header className="sticky top-0 z-40 border-b border-brand-forest/10 bg-white/95 px-3 backdrop-blur-md sm:px-6">
      <div className="flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            aria-label="Open admin navigation"
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand-forest transition-colors hover:bg-brand-cream lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="whitespace-nowrap text-xs font-bold tracking-[0.12em] text-brand-forest lg:hidden">
            STORE ADMIN
          </span>
          <div className="relative hidden w-full max-w-md lg:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70" />
            <input
              aria-label="Search"
              placeholder="Search..."
              className="h-10 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/55 pl-10 pr-4 text-sm outline-none placeholder:text-brand-muted/60 focus:border-brand-gold-dark/50 focus:ring-2 focus:ring-brand-gold-dark/15"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread orders` : ""}`}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-brand-cream hover:text-brand-forest"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[9px] font-bold leading-none text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            side="bottom"
            sideOffset={8}
            className="w-[min(90vw,360px)] gap-0 overflow-hidden rounded-xl border border-brand-forest/10 bg-white p-0 text-brand-forest shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-brand-forest/10 px-4 py-3">
              <div>
                <p className="text-sm font-bold">Order notifications</p>
                <p className="mt-0.5 text-xs text-brand-muted">
                  {unreadCount} unread{" "}
                  {unreadCount === 1 ? "notification" : "notifications"}
                </p>
              </div>
              {isFetching && (
                <span className="text-[11px] text-brand-muted">Updating…</span>
              )}
            </div>

            {isError ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-red-700">
                  Could not load order notifications.
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-2 text-xs font-semibold text-brand-forest underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            ) : pendingOrders.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-brand-muted">
                You&apos;re all caught up. New pending orders will appear here.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {pendingOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`flex items-center gap-2 border-b border-brand-forest/5 px-3 py-2 transition-colors last:border-b-0 hover:bg-brand-cream/70 ${
                      !readOrderIds.has(order.id) ? "bg-brand-gold/10" : ""
                    }`}
                  >
                    <Link
                      href={`/admin/orders/${order.id}`}
                      onClick={() => markAsRead(order.id)}
                      className="min-w-0 flex-1 px-1 py-1"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {!readOrderIds.has(order.id) && (
                              <span className="shrink-0 rounded-full bg-brand-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand-forest">
                                New
                              </span>
                            )}
                            <p className="truncate text-sm font-semibold">
                              Order #{order.order_number}
                            </p>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-brand-muted">
                            {order.customer_name}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-brand-forest">
                          {formatCurrency(order.total)}
                        </span>
                      </div>
                      <p className="mt-2 text-[10px] text-brand-muted">
                        {format(new Date(order.created_at), "MMM d, h:mm a")}
                      </p>
                    </Link>
                    {userRole === "admin" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete order ${order.order_number}`}
                        className="h-8 w-8 shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() =>
                          setOrderToDelete({
                            id: order.id,
                            order_number: order.order_number,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <Link
              href="/admin/orders"
              className="flex items-center justify-center gap-1.5 border-t border-brand-forest/10 px-4 py-3 text-center text-xs font-bold text-brand-forest transition-colors hover:bg-brand-cream"
            >
              View all orders
              <ExternalLink className="h-3 w-3" />
            </Link>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-brand-cream sm:gap-3 sm:px-3"
            >
              <Avatar className="h-9 w-9 shrink-0 border border-brand-gold/50">
                <AvatarFallback className="bg-brand-forest text-brand-gold-light">
                  <Coffee className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <span className="hidden min-w-0 sm:block">
                <span className="block max-w-48 truncate text-xs font-semibold text-brand-forest">
                  {user?.email || "Admin account"}
                </span>
                <span className="mt-0.5 block text-[10px] font-medium text-brand-muted">
                  {userRole && userRole in ROLE_LABELS
                    ? ROLE_LABELS[userRole as UserRole]
                    : userRole || "Staff"}
                </span>
              </span>
              <span className="hidden text-xs text-brand-muted sm:block">⌄</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-semibold">
                {user?.email || "Admin account"}
              </p>
              <p className="text-xs text-muted-foreground">
                {userRole && userRole in ROLE_LABELS
                  ? ROLE_LABELS[userRole as UserRole]
                  : userRole || "Staff"}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/">
                <Store />
                Back to Store
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => void handleLogout()}
            >
              <LogOut />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>

      <AlertDialog
        open={!!orderToDelete}
        onOpenChange={(open) => {
          if (!open && !deleteOrder.isPending) setOrderToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this order?</AlertDialogTitle>
            <AlertDialogDescription>
              Order {orderToDelete?.order_number} and its items will be
              permanently deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteOrder.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={deleteOrder.isPending}
              onClick={() => {
                if (orderToDelete) deleteOrder.mutate(orderToDelete.id);
              }}
            >
              {deleteOrder.isPending ? "Deleting..." : "Delete order"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
