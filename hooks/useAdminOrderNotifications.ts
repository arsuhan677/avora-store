import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const ORDER_NOTIFICATIONS_QUERY_KEY = ["admin-order-notifications"];
const supabase = createClient();
const READ_NOTIFICATIONS_EVENT = "admin-order-notifications-read";

function subscribeToReadNotifications(onChange: () => void) {
  window.addEventListener(READ_NOTIFICATIONS_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(READ_NOTIFICATIONS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getReadNotificationsSnapshot(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey) || "[]";
  } catch (error) {
    console.error("Could not read order notification state:", error);
    return "[]";
  }
}

export interface AdminOrderNotification {
  id: string;
  order_number: string;
  customer_name: string;
  total: number;
  status: string;
  created_at: string;
}

export function useAdminOrderNotifications() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const readStorageKey = `admin-order-notifications-read:${user?.id || "guest"}`;
  const readOrderIdsSnapshot = useSyncExternalStore(
    subscribeToReadNotifications,
    () => getReadNotificationsSnapshot(readStorageKey),
    () => "[]",
  );
  const readOrderIds = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(readOrderIdsSnapshot);
      return new Set(
        Array.isArray(parsed)
          ? parsed.filter((id): id is string => typeof id === "string")
          : [],
      );
    } catch (error) {
      console.error("Could not parse saved order notification state:", error);
      return new Set<string>();
    }
  }, [readOrderIdsSnapshot]);
  const knownOrderIds = useRef(new Set<string>());
  const notifiedOrderIds = useRef(new Set<string>());
  const hasInitialSnapshot = useRef(false);

  const query = useQuery({
    queryKey: ORDER_NOTIFICATIONS_QUERY_KEY,
    queryFn: async () => {
      const { data, count, error } = await supabase
        .from("orders")
        .select(
          "id, order_number, customer_name, total, status, created_at",
          { count: "exact" },
        )
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;

      return {
        orders: (data || []) as AdminOrderNotification[],
        count: count || 0,
      };
    },
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!query.data) return;

    const currentIds = new Set(query.data.orders.map((order) => order.id));
    if (!hasInitialSnapshot.current) {
      hasInitialSnapshot.current = true;
      knownOrderIds.current = new Set([
        ...knownOrderIds.current,
        ...currentIds,
      ]);
      return;
    }

    for (const order of query.data.orders) {
      if (
        !knownOrderIds.current.has(order.id) &&
        !notifiedOrderIds.current.has(order.id) &&
        order.status === "pending"
      ) {
        toast.success("New order received", {
          description: `${order.order_number} · ${order.customer_name}`,
        });
        notifiedOrderIds.current.add(order.id);
      }
    }

    knownOrderIds.current = new Set([
      ...knownOrderIds.current,
      ...currentIds,
    ]);
  }, [query.data]);

  useEffect(() => {
    const channel = supabase
      .channel("admin-order-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const order = payload.new as Partial<AdminOrderNotification>;

          if (
            order.status === "pending" &&
            order.id &&
            !knownOrderIds.current.has(order.id) &&
            !notifiedOrderIds.current.has(order.id)
          ) {
            toast.success("New order received", {
              description: [
                order.order_number,
                order.customer_name,
              ]
                .filter(Boolean)
                .join(" · "),
            });
            notifiedOrderIds.current.add(order.id);
            knownOrderIds.current.add(order.id);
          }

          void queryClient.invalidateQueries({
            queryKey: ORDER_NOTIFICATIONS_QUERY_KEY,
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        () => {
          void queryClient.invalidateQueries({
            queryKey: ORDER_NOTIFICATIONS_QUERY_KEY,
          });
        },
      )
      .subscribe((status, error) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error("Order notification subscription failed:", error);
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const markAsRead = useCallback(
    (orderId: string) => {
      if (readOrderIds.has(orderId)) return;

      const nextReadOrderIds = new Set(readOrderIds);
      nextReadOrderIds.add(orderId);

      try {
        window.localStorage.setItem(
          readStorageKey,
          JSON.stringify([...nextReadOrderIds]),
        );
        window.dispatchEvent(new Event(READ_NOTIFICATIONS_EVENT));
      } catch (error) {
        console.error("Could not save order notification state:", error);
        toast.error("Could not save notification as read.");
      }
    },
    [readOrderIds, readStorageKey],
  );
  const unreadCount =
    query.data?.orders.filter((order) => !readOrderIds.has(order.id)).length ||
    0;

  return { ...query, markAsRead, unreadCount, readOrderIds };
}
