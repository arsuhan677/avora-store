"use client";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useOrder, useUpdateOrderStatus } from "@/hooks/useOrders";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle,
  Clock3,
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  Send,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { OrderCourierSection } from "@/components/admin/OrderCourierSection";
import { PrintModal } from "@/components/admin/PrintModel";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

const statusOptions = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export default function AdminOrderDetails() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: order, isLoading, refetch } = useOrder(slug || "");
  const { data: storeSettings } = useStoreSettings();
  const updateStatus = useUpdateOrderStatus();
  const { t, formatCurrency, settings } = useSiteSettings();
  const deliveryMapUrl = order?.notes?.match(
    /https:\/\/maps\.google\.com\/\?q=-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/,
  )?.[0];
  const [printModal, setPrintModal] = useState<{
    open: boolean;
    type: "invoice" | "courier-slip" | "courier-label";
  }>({
    open: false,
    type: "invoice",
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-brand-gold/25 text-brand-forest";
      case "confirmed":
        return "bg-brand-forest text-brand-gold-light";
      case "processing":
        return "bg-brand-forest/10 text-brand-forest";
      case "shipped":
        return "bg-brand-cream-soft text-brand-muted";
      case "delivered":
        return "bg-brand-forest text-white";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-brand-cream-soft text-brand-muted";
    }
  };

  const getStatusLabel = (status: string) => {
    const translated = t(`order.status.${status}`);
    return translated === `order.status.${status}`
      ? status.charAt(0).toUpperCase() + status.slice(1)
      : translated;
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;
    await updateStatus.mutateAsync({ id: order.id, status: newStatus as any });
    if (newStatus === "confirmed" && !order.fb_purchase_sent) {
      sendPurchaseEvent();
    }
    refetch();
  };

  const sendPurchaseEvent = async () => {
    if (!order) return;
    const supabase = createClient();
    try {
      const eventId = `purchase_${order.order_number}_${Date.now()}`;
      const { data, error } = await supabase.functions.invoke("meta-capi", {
        body: {
          event_name: "Purchase",
          event_id: eventId,
          custom_data: {
            value: order.total,
            currency: settings.currency_code,
            order_id: order.order_number,
            contents:
              order.order_items?.map((item: any) => ({
                id: item.product_id,
                quantity: item.quantity,
                item_price: item.price,
              })) || [],
            content_type: "product",
          },
          user_data: {
            em: order.customer_email || undefined,
            ph: order.customer_phone || undefined,
          },
        },
      });
      if (error) throw error;
      if (data?.success && !data?.skipped) {
        await supabase
          .from("orders")
          .update({ fb_purchase_sent: true })
          .eq("id", order.id);
        refetch();
        toast.success("Purchase event sent to Meta");
      } else if (data?.skipped) {
        toast.info(`Purchase event skipped: ${data.reason}`);
      }
    } catch (err: any) {
      toast.error(
        "Failed to send Purchase event: " + (err.message || "Unknown error"),
      );
    }
  };

  const markAsPaid = async () => {
    if (!order) return;
    const supabase = createClient();
    await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        paid_amount: order.total,
        due_amount: 0,
      })
      .eq("id", order.id);
    refetch();
    toast.success("Marked as paid");
  };

  const getWhatsAppStatusMessage = (status: string) => {
    const storeName = storeSettings?.store_name || "Our Store";
    const orderNo = order?.order_number || "";
    const name = order?.customer_name || "Customer";
    const trackingId = (order as any)?.courier_tracking_id;

    const templates: Record<string, string> = {
      pending: `Hello ${name},\n\nThank you for your order *${orderNo}* from *${storeName}*! 🛍️\n\nYour order is currently *Pending*. We will confirm it shortly.\n\nThank you! 🙏`,
      confirmed: `Hello ${name},\n\nGreat news! Your order *${orderNo}* from *${storeName}* has been *Confirmed* ✅\n\nWe are preparing your order now.\n\nThank you for shopping with us! 🙏`,
      processing: `Hello ${name},\n\nYour order *${orderNo}* from *${storeName}* is now being *Processed* 📦\n\nWe'll notify you once it's shipped.\n\nThank you! 🙏`,
      shipped: `Hello ${name},\n\nYour order *${orderNo}* from *${storeName}* has been *Shipped* 🚚\n\n${trackingId ? `Tracking ID: *${trackingId}*\n` : ""}Your order is on the way!\n\nThank you! 🙏`,
      delivered: `Hello ${name},\n\nYour order *${orderNo}* from *${storeName}* has been *Delivered* ✅🎉\n\nWe hope you enjoy your purchase! If you have any questions, feel free to reach out.\n\nThank you! 🙏`,
      cancelled: `Hello ${name},\n\nWe're sorry to inform you that your order *${orderNo}* from *${storeName}* has been *Cancelled* ❌\n\nIf you have any questions, please contact us.\n\nThank you! 🙏`,
    };

    return templates[status] || templates.pending;
  };

  const getDialCode = (countryCode: string): string => {
    const dialCodes: Record<string, string> = {
      BD: "880",
      IN: "91",
      PK: "92",
      US: "1",
      GB: "44",
      AE: "971",
      SA: "966",
      MY: "60",
      SG: "65",
      AU: "61",
      CA: "1",
      DE: "49",
      FR: "33",
      IT: "39",
      ES: "34",
      NL: "31",
      TR: "90",
      EG: "20",
      NG: "234",
      KE: "254",
      ZA: "27",
      BR: "55",
      MX: "52",
      JP: "81",
      KR: "82",
      CN: "86",
      ID: "62",
      TH: "66",
      PH: "63",
      VN: "84",
      NP: "977",
      LK: "94",
      MM: "95",
      QA: "974",
      KW: "965",
      BH: "973",
      OM: "968",
      JO: "962",
      LB: "961",
      IQ: "964",
    };
    return dialCodes[countryCode] || "880";
  };

  const sendWhatsAppStatus = () => {
    if (!order) return;
    let phone = order.customer_phone.replace(/[^0-9]/g, "");
    const dialCode = getDialCode(settings.default_country_code);
    // If phone doesn't already start with the country dial code, prepend it
    if (!phone.startsWith(dialCode)) {
      // Remove leading zero if present (local format)
      phone = phone.replace(/^0+/, "");
      phone = dialCode + phone;
    }
    const message = encodeURIComponent(getWhatsAppStatusMessage(order.status));
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-gold-dark" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-brand-forest/10 bg-white p-10 text-center shadow-sm">
        <p className="mb-4 text-brand-muted">Order not found</p>
        <Button
          className="bg-brand-forest text-brand-gold-light hover:bg-brand-forest-soft"
          onClick={() => router.push("/admin/orders")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Orders
        </Button>
      </div>
    );
  }

  const progressStatuses = statusOptions.slice(0, -1);
  const currentProgressIndex = progressStatuses.findIndex(
    (status) => status === order.status,
  );
  const itemCount =
    order.order_items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 pb-8">
      <section className="relative isolate overflow-hidden rounded-3xl bg-brand-forest px-4 py-5 text-white shadow-[0_16px_40px_rgba(16,44,36,0.16)] sm:px-6 sm:py-6">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-brand-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-24 w-48 rounded-full bg-white/5 blur-2xl" />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/admin/orders")}
              aria-label="Back to orders"
              className="mt-1 h-10 w-10 shrink-0 rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light/90">
                Order management
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {order.order_number}
                </h1>
                <span className="inline-flex rounded-full border border-brand-gold/30 bg-brand-gold/15 px-2.5 py-1 text-[10px] font-semibold capitalize text-brand-gold-light">
                  {getStatusLabel(order.status)}
                </span>
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/65 sm:text-sm">
                <span>
                  {format(new Date(order.created_at), "MMMM dd, yyyy")}
                </span>
                <span aria-hidden="true">·</span>
                <span>{format(new Date(order.created_at), "hh:mm a")}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </p>
            </div>
          </div>
          <div className="w-full rounded-2xl border border-white/10 bg-white/[0.08] p-3 sm:w-48 sm:shrink-0">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.15em] text-white/60">
              Update status
            </span>
            <Select
              value={order.status}
              onValueChange={handleStatusChange}
              disabled={updateStatus.isPending}
            >
              <SelectTrigger
                className={`h-10 w-full rounded-xl border-white/10 font-semibold capitalize shadow-none ${getStatusColor(order.status)}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                {statusOptions.map((s) => (
                  <SelectItem key={s} value={s}>
                    {getStatusLabel(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {order.status === "cancelled" ? (
        <section className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-red-800 sm:items-center">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
            <XCircle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">This order was cancelled</h2>
            <p className="mt-0.5 text-xs text-red-700/80">
              The order is no longer moving through the fulfillment steps.
            </p>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-brand-forest/[0.08] bg-white px-4 py-4 shadow-[0_6px_24px_rgba(16,44,36,0.04)] sm:px-6 sm:py-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-brand-forest">
                Fulfillment progress
              </h2>
              <p className="mt-0.5 text-xs text-brand-muted">
                Track this order from confirmation to delivery
              </p>
            </div>
            <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-forest">
              Step {currentProgressIndex + 1} of {progressStatuses.length}
            </span>
          </div>
          <div className="flex">
            {progressStatuses.map((status, index) => {
              const isComplete = index < currentProgressIndex;
              const isCurrent = index === currentProgressIndex;
              return (
                <div
                  key={status}
                  className="relative flex min-w-0 flex-1 flex-col items-center text-center"
                >
                  {index > 0 && (
                    <span
                      className={`absolute left-[-50%] top-4 h-0.5 w-full ${
                        index <= currentProgressIndex
                          ? "bg-brand-forest"
                          : "bg-brand-forest/10"
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${
                      isComplete
                        ? "border-brand-forest bg-brand-forest text-white"
                        : isCurrent
                          ? "border-brand-gold-dark bg-brand-gold text-brand-forest shadow-[0_0_0_4px_rgba(214,175,89,0.16)]"
                          : "border-brand-forest/10 bg-white text-brand-muted"
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span
                    className={`mt-2 max-w-full px-0.5 text-[9px] font-semibold sm:text-[11px] ${
                      isCurrent
                        ? "text-brand-forest"
                        : isComplete
                          ? "text-brand-forest/70"
                          : "text-brand-muted"
                    }`}
                  >
                    {getStatusLabel(status)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section
        aria-label="Order financial summary"
        className="grid grid-cols-3 gap-2.5 sm:gap-3"
      >
        {[
          {
            label: "Order total",
            value: formatCurrency(order.total),
            note: `${itemCount} ${itemCount === 1 ? "item" : "items"} in this order`,
            icon: <FileText className="h-4 w-4" />,
            iconClass: "bg-brand-cream text-brand-forest",
          },
          {
            label: "Paid",
            value: formatCurrency(order.paid_amount),
            note:
              order.payment_status === "paid"
                ? "Payment complete"
                : order.paid_amount > 0
                  ? "Amount received"
                  : "No payment received",
            icon: <CheckCircle className="h-4 w-4" />,
            iconClass: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Balance due",
            value: formatCurrency(order.due_amount),
            note:
              order.due_amount > 0
                ? "Awaiting payment"
                : "No balance remaining",
            icon: <Clock3 className="h-4 w-4" />,
            iconClass:
              order.due_amount > 0
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700",
          },
        ].map((summary) => (
          <div
            key={summary.label}
            className="min-w-0 rounded-2xl border border-brand-forest/[0.08] bg-white p-3 shadow-[0_6px_24px_rgba(16,44,36,0.04)] sm:p-4"
          >
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${summary.iconClass}`}
              >
                {summary.icon}
              </span>
              <p className="text-[10px] font-semibold text-brand-muted sm:truncate sm:text-xs">
                {summary.label}
              </p>
            </div>
            <p className="mt-2 truncate text-sm font-bold tracking-tight text-brand-forest sm:mt-3 sm:text-lg">
              {summary.value}
            </p>
            <p className="mt-1 hidden truncate text-[10px] text-brand-muted sm:block">
              {summary.note}
            </p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)] xl:gap-6">
        <div className="min-w-0 space-y-5 xl:space-y-6">
          <section className="overflow-hidden rounded-2xl border border-brand-forest/10 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-brand-forest/10 px-5 py-4 sm:px-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                <Package className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold text-brand-forest">Order items</h2>
                <p className="mt-0.5 text-xs text-brand-muted">Products and order total</p>
              </div>
            </div>
            <div className="space-y-4 p-4 sm:p-6">
              {Object.values(
                order.order_items?.reduce((acc: any, item: any) => {
                  const color = item.variant_info?.color || "";
                  const fabric = item.variant_info?.fabric || "";
                  const key = `${item.product_id}-${color}-${fabric}-${item.price}`;

                  if (!acc[key]) {
                    const baseName = item.product_name.includes(" (")
                      ? item.product_name.substring(0, item.product_name.lastIndexOf(" ("))
                      : item.product_name;

                    acc[key] = {
                      ...item,
                      product_name: baseName || item.product_name,
                      grouped_sizes: [],
                      total_quantity: 0,
                      group_total_price: 0,
                    };
                  }

                  if (item.variant_info?.size) {
                    acc[key].grouped_sizes.push({ size: item.variant_info.size, qty: item.quantity });
                  }

                  acc[key].total_quantity += item.quantity;
                  acc[key].group_total_price += item.price * item.quantity;

                  return acc;
                }, {}) || {}
              ).map((item: any) => (
                <div key={item.id || item.product_id} className="flex items-center gap-3 rounded-xl border border-brand-forest/[0.08] bg-white p-3 sm:gap-4 sm:p-4">
                  <Image
                    src={item.product_image || "/placeholder.svg"}
                    alt={item.product_name}
                    height={56}
                    width={56}
                    className="h-14 w-14 shrink-0 rounded-xl border border-brand-forest/10 bg-brand-cream object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-forest">
                      {item.product_name}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {item.variant_info?.color && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-[11px]">
                          <span className="font-medium text-brand-muted">Color:</span>
                          <span className="font-semibold text-brand-forest">{item.variant_info.color}</span>
                        </span>
                      )}
                      {item.variant_info?.fabric && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-cream px-2.5 py-1 text-[11px]">
                          <span className="font-medium text-brand-muted">Fabric:</span>
                          <span className="font-semibold text-brand-forest">{item.variant_info.fabric}</span>
                        </span>
                      )}
                    </div>
                    {item.grouped_sizes?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
                        <span className="font-medium text-brand-muted">Sizes:</span>
                        {item.grouped_sizes.map((s: any, idx: number) => (
                          <span key={idx} className="font-bold text-brand-forest">
                            {s.size} <span className="font-normal text-brand-muted">({s.qty})</span>{idx < item.grouped_sizes.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-1 text-xs text-brand-muted">
                      {formatCurrency(item.price)} × {item.total_quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-brand-forest">
                    {formatCurrency(item.group_total_price)}
                  </p>
                </div>
              ))}

              <div className="space-y-2 rounded-xl bg-brand-cream/75 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-brand-muted">
                  {t("cart.subtotal")}
                  </span>
                  <span className="font-medium text-brand-forest">{formatCurrency(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-muted">
                  {t("cart.shipping")}
                  </span>
                  <span className="font-medium text-brand-forest">{formatCurrency(order.shipping_cost)}</span>
                </div>
                <div className="flex justify-between border-t border-brand-forest/10 pt-3 text-base font-semibold">
                  <span className="text-brand-forest">{t("cart.total")}</span>
                  <span className="text-brand-forest">{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-semibold text-brand-forest">Payment info</h2>
                  <p className="mt-0.5 text-xs text-brand-muted">Payment method and balance</p>
                </div>
              </div>
              <span
                className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                  order.payment_status === "paid"
                    ? "bg-brand-forest text-white"
                    : order.payment_status === "partial_paid"
                      ? "bg-brand-gold/30 text-brand-forest"
                      : "bg-brand-cream-soft text-brand-muted"
                }`}
              >
                {order.payment_status === "paid"
                  ? "Paid"
                  : order.payment_status === "partial_paid"
                    ? "Partial Paid"
                    : "Unpaid"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs font-medium text-brand-muted">Method</span>
                <p className="mt-1 font-semibold text-brand-forest">
                  {order.payment_method_name || order.payment_method}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-brand-muted">Shipping method</span>
                <p className="mt-1 font-semibold text-brand-forest">{order.shipping_method}</p>
              </div>
              {(order.paid_amount > 0 || order.due_amount > 0) && (
                <>
                  <div>
                    <span className="text-xs font-medium text-brand-muted">Paid</span>
                    <p className="mt-1 font-semibold text-brand-forest">
                      {formatCurrency(order.paid_amount)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-brand-muted">Due</span>
                    <p className="mt-1 font-semibold text-brand-forest">
                      {formatCurrency(order.due_amount)}
                    </p>
                  </div>
                </>
              )}
              {order.transaction_id && (
                <div className="col-span-2 rounded-xl bg-brand-cream/75 p-3">
                  <span className="text-xs font-medium text-brand-muted">Transaction ID</span>
                  <p className="mt-1 break-all font-mono font-medium text-brand-forest">
                    {order.transaction_id}
                  </p>
                </div>
              )}
            </div>
            {order.payment_status !== "paid" && (
              <Button
                size="sm"
                variant="outline"
                className="mt-5 h-10 gap-2 rounded-xl border-brand-forest/15 bg-brand-cream text-brand-forest hover:bg-brand-forest hover:text-brand-gold-light"
                onClick={markAsPaid}
              >
                <CheckCircle className="h-4 w-4" />
                Mark as Paid
              </Button>
            )}
          </section>

          <OrderCourierSection
            order={order}
            onPrintLabel={() =>
              setPrintModal({ open: true, type: "courier-label" })
            }
          />

          {order.status === "confirmed" && (
            <section className="rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-brand-forest">Meta Purchase Event</h2>
                  <p className="mt-1 text-xs text-brand-muted">
                    {order.fb_purchase_sent
                      ? "✅ Purchase event already sent"
                      : "⚠️ Purchase event not sent yet"}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={order.fb_purchase_sent ? "outline" : "default"}
                  onClick={sendPurchaseEvent}
                  className={`gap-2 rounded-xl ${order.fb_purchase_sent ? "border-brand-forest/15 text-brand-forest hover:bg-brand-cream" : "bg-brand-forest text-brand-gold-light hover:bg-brand-forest-soft"}`}
                >
                  <Send className="h-4 w-4" />
                  {order.fb_purchase_sent ? "Resend" : "Send"} Purchase Event
                </Button>
              </div>
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-5 xl:space-y-6">
          <section className="rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                <UserRound className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-semibold text-brand-forest">Customer</h2>
                <p className="mt-0.5 text-xs text-brand-muted">Contact information</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-xs font-medium text-brand-muted">Name</span>
                <p className="mt-1 font-semibold text-brand-forest">{order.customer_name}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-brand-muted">Phone</span>
                <a
                  href={`tel:${order.customer_phone}`}
                  className="mt-1 block font-semibold text-brand-forest hover:text-brand-gold-dark hover:underline"
                >
                  {order.customer_phone}
                </a>
              </div>
              {order.customer_email && (
                <div>
                  <span className="text-xs font-medium text-brand-muted">Email</span>
                  <p className="mt-1 break-all font-medium text-brand-forest">{order.customer_email}</p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
                <MapPin className="h-5 w-5" />
              </span>
              <h2 className="font-semibold text-brand-forest">Shipping address</h2>
            </div>
            <p className="text-sm leading-6 text-brand-forest">{order.shipping_address}</p>
            {order.shipping_city && order.shipping_city !== "-" && (
              <p className="mt-1 text-sm text-brand-muted">
                {order.shipping_city}
              </p>
            )}
            {deliveryMapUrl && (
              <a
                href={deliveryMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-semibold text-brand-gold-dark underline underline-offset-2"
              >
                Open location in Google Maps
              </a>
            )}
          </section>

          {order.notes && (
            <section className="rounded-2xl border border-brand-gold/50 bg-brand-cream/65 p-5 sm:p-6">
              <h2 className="mb-2 text-sm font-semibold text-brand-forest">Order notes</h2>
              <p className="whitespace-pre-wrap text-sm leading-6 text-brand-muted">{order.notes}</p>
            </section>
          )}

          <section className="space-y-3 rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-3 font-semibold text-brand-forest">Print documents</h2>
            <Button
              variant="outline"
              className="h-10 w-full justify-start gap-2 rounded-xl border-brand-forest/10 bg-brand-cream/55 text-brand-forest hover:border-brand-forest/20 hover:bg-brand-forest hover:text-brand-gold-light"
              onClick={() => setPrintModal({ open: true, type: "invoice" })}
            >
              <FileText className="h-4 w-4" />
              Print Invoice
            </Button>
            <Button
              variant="outline"
              className="h-10 w-full justify-start gap-2 rounded-xl border-brand-forest/10 bg-brand-cream/55 text-brand-forest hover:border-brand-forest/20 hover:bg-brand-forest hover:text-brand-gold-light"
              onClick={() =>
                setPrintModal({ open: true, type: "courier-slip" })
              }
            >
              <Printer className="h-4 w-4" />
              Print Courier Slip
            </Button>
          </section>

          <section className="rounded-2xl border border-brand-forest/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-brand-forest" />
              <h2 className="font-semibold text-brand-forest">Send status via WhatsApp</h2>
            </div>
            <p className="mb-4 text-xs leading-5 text-brand-muted">
              Send current order status ({order.status}) to{" "}
              {order.customer_name} on WhatsApp
            </p>
            <Button
              className="w-full gap-2 bg-[#25D366] hover:bg-[#1da851] text-white"
              onClick={sendWhatsAppStatus}
            >
              <MessageCircle className="h-4 w-4" />
              Send on WhatsApp
            </Button>
          </section>
        </aside>
      </div>

      {/* Print Modal */}
      <PrintModal
        open={printModal.open}
        onClose={() => setPrintModal({ open: false, type: "invoice" })}
        type={printModal.type}
        order={order}
        storeSettings={
          (storeSettings as any) || {
            store_name: "My Store",
            store_logo: "",
            store_tagline: "",
            store_email: "",
            store_phone: "",
            store_address: "",
            store_city: "",
            store_postal_code: "",
            facebook_url: "",
            instagram_url: "",
            twitter_url: "",
            youtube_url: "",
            whatsapp_number: "",
            footer_text: "",
          }
        }
        formatCurrency={formatCurrency}
      />
    </div>
  );
}
