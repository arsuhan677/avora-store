"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useAuth } from "@/hooks/useAuth";
import {
  useCheckoutLeadCapture,
  useConvertLead,
} from "@/hooks/useCheckoutLeads";
import { Coupon, useIncrementCouponUsage } from "@/hooks/useCoupons";
import { useCreateOrder } from "@/hooks/useOrders";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { useShippingMethods } from "@/hooks/useShippingMethods";
import { trackInitiateCheckout } from "@/lib/facebook-pixel";
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  Home,
  Lock,
  MapPin,
  Minus,
  Phone,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { CouponInput } from "./CouponInput";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const { formatCurrency, settings, t } = useSiteSettings();
  const createOrder = useCreateOrder();
  const incrementCouponUsage = useIncrementCouponUsage();
  const { data: shippingMethods = [], isLoading: isLoadingMethods } =
    useShippingMethods(true);
  const { data: paymentMethods = [], isLoading: isLoadingPayments } =
    usePaymentMethods(true);
  const { debouncedSave, saveImmediately, clearLeadStorage } =
    useCheckoutLeadCapture();
  const convertLead = useConvertLead();

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [transactionId, setTransactionId] = useState("");

  const [specialNote, setSpecialNote] = useState("");
  const [gpsCoordinates, setGpsCoordinates] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    shippingMethodId: "",
    paymentMethodId: "",
  });

  useEffect(() => {
    if (shippingMethods.length > 0 && !formData.shippingMethodId) {
      setFormData((prev) => ({
        ...prev,
        shippingMethodId: shippingMethods[0].id,
      }));
    }
  }, [shippingMethods]);

  useEffect(() => {
    if (paymentMethods.length > 0 && !formData.paymentMethodId) {
      setFormData((prev) => ({
        ...prev,
        paymentMethodId: paymentMethods[0].id,
      }));
    }
  }, [paymentMethods]);

  const selectedShipping = shippingMethods.find(
    (m) => m.id === formData.shippingMethodId
  );
  const mapsUrl = gpsCoordinates
    ? `https://maps.google.com/?q=${gpsCoordinates.latitude.toFixed(6)},${gpsCoordinates.longitude.toFixed(6)}`
    : "";
  const deliveryAddress = [
    formData.address.trim(),
    gpsCoordinates
      ? `${t("checkout.gpsLocation")}: ${gpsCoordinates.latitude.toFixed(6)}, ${gpsCoordinates.longitude.toFixed(6)}`
      : "",
  ]
    .filter(Boolean)
    .join(" | ");
  const orderShippingAddress = deliveryAddress || "-";
  const shippingCost = selectedShipping?.base_rate || 0;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const selectedPayment = paymentMethods.find(
    (m) => m.id === formData.paymentMethodId
  );

  const hasPartial = selectedPayment?.allow_partial_delivery_payment || false;
  let advanceAmount = 0;
  let dueOnDelivery = total;

  if (hasPartial && selectedPayment) {
    if (selectedPayment.partial_type === "delivery_charge") {
      advanceAmount = shippingCost;
    } else if (selectedPayment.partial_type === "fixed_amount") {
      advanceAmount = Math.min(
        selectedPayment.fixed_partial_amount || 0,
        total
      );
    }
    dueOnDelivery = total - advanceAmount;
  }

  const requiresTrxId = selectedPayment?.require_transaction_id || false;

  const orderNotes = [
    t("checkout.deliveryOrder"),
    mapsUrl
      ? `${t("checkout.gpsLocation")}: ${mapsUrl}`
      : null,
    specialNote.trim()
      ? `${t("checkout.noteLabel")}: ${specialNote.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const handleUseCurrentLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(t("checkout.locationUnsupported"));
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setGpsCoordinates({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? t("checkout.locationPermissionDenied")
            : t("checkout.locationUnavailable"),
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const buildLeadData = useCallback(
    () => ({
      customer_name: formData.fullName,
      phone: formData.phone,
      email: "",
      address: orderShippingAddress,
      city: "",
      country: settings.default_country_name,
      notes: orderNotes,
      items: items.map((item) => ({
        product_id: item.productId || item.id,
        product_name: item.name,
        unit_price: item.salePrice ?? item.price,
        quantity: item.quantity,
        line_total: (item.salePrice ?? item.price) * item.quantity,
      })),
      subtotal,
      shipping_fee: shippingCost,
      total,
      currency_code: settings.currency_code,
    }),
    [
      formData,
      orderNotes,
      items,
      subtotal,
      shippingCost,
      total,
      orderShippingAddress,
      settings.currency_code,
      settings.default_country_name,
      t,
    ]
  );

  useEffect(() => {
    if (formData.phone && items.length > 0) {
      debouncedSave(buildLeadData());
    }
  }, [formData, items.length, buildLeadData, debouncedSave]);

  useEffect(() => {
    if (items.length > 0) {
      trackInitiateCheckout({
        value: total,
        currency: settings.currency_code,
        numItems: items.reduce((acc, i) => acc + i.quantity, 0),
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.phone.trim()) {
      toast.error(t("checkout.invalidNamePhone"));
      return;
    }

    if (items.length === 0) {
      toast.error(t("checkout.emptyCoffeeOrder"));
      return;
    }

    if (!formData.address.trim() && !gpsCoordinates) {
      toast.error(t("checkout.deliveryLocationRequired"));
      return;
    }

    if (items.length > 0 && requiresTrxId && !transactionId.trim()) {
      toast.error(t("checkout.transactionIdRequired"));
      return;
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
    const partialSnapshot =
      hasPartial && selectedPayment
        ? {
            partial_type: selectedPayment.partial_type,
            fixed_partial_amount: selectedPayment.fixed_partial_amount,
            advance_amount: advanceAmount,
            due_on_delivery: dueOnDelivery,
          }
        : null;

    try {
      if (items.length > 0) await saveImmediately();
      const orderResult = await createOrder.mutateAsync({
        order: {
          order_number: orderNumber,
          user_id: user?.id || null,
          customer_name: formData.fullName.trim(),
          customer_phone: formData.phone.trim(),
          customer_email: null,
          shipping_address: orderShippingAddress,
          shipping_city: "-",
          shipping_method: selectedShipping?.name || t("checkout.deliveryOrder"),
          shipping_cost: shippingCost,
          payment_method: selectedPayment?.code || "cod",
          subtotal,
          total,
          status: "pending",
          notes: orderNotes,
          payment_method_id: selectedPayment?.id || null,
          payment_method_name:
            selectedPayment?.name || t("checkout.paymentMethod"),
          payment_status: hasPartial ? "partial_paid" : "unpaid",
          paid_amount: advanceAmount,
          due_amount: dueOnDelivery,
          transaction_id: transactionId.trim() || null,
          partial_rule_snapshot: partialSnapshot,
        },
        items: items.map((item) => {
          const productId =
            item.productId ||
            (item.id.includes("-") && item.variantId
              ? item.id.replace(`-${item.variantId}`, "")
              : item.id);
          return {
            product_id: productId,
            product_name: item.name,
            product_image: item.image,
            quantity: item.quantity,
            price: item.salePrice ?? item.price,
            variant_id: item.variantId || null,
            variant_info: item.variantInfo
              ? JSON.parse(JSON.stringify(item.variantInfo))
              : null,
          };
        }),
      });

      if (orderResult?.id && items.length > 0) {
        convertLead.mutate(orderResult.id);
      }
      clearLeadStorage();

      if (appliedCoupon && items.length > 0) {
        incrementCouponUsage.mutate(appliedCoupon.id);
      }

      clearCart();
      router.push(`/order-success?orderId=${orderNumber}`);
    } catch {
      // Handled by mutation toast
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-forest pb-24 font-sans">
      {/* Cream Header Banner */}
      <section className="w-full bg-brand-cream border-b border-brand-forest/10 pt-8 pb-8 md:pt-14 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-brand-muted/75">
            <Link
              href="/"
              className="flex items-center gap-1 whitespace-nowrap transition-colors hover:text-brand-forest"
            >
              <Home className="h-3.5 w-3.5" />
              <span>{t("nav.home")}</span>
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <Link
              href="/shop"
              className="hidden whitespace-nowrap transition-colors hover:text-brand-forest sm:inline"
            >
              {t("coffee.menu.title")}
            </Link>
            <ChevronRight className="hidden h-3 w-3 shrink-0 sm:block" />
            <span className="whitespace-nowrap font-semibold text-brand-forest">
              {t("checkout.deliveryOrder")}
            </span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-semibold text-brand-forest tracking-tight">
            {t("checkout.yourCoffeeOrder")}
          </h1>
          <p className="text-xs sm:text-sm text-brand-muted/80 mt-1.5">
            {t("checkout.formHeading")}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Contact & Delivery Details */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Contact & Delivery Details */}
              <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_8px_28px_rgba(16,44,36,0.04)] space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-brand-forest">
                      {t("checkout.yourDetails")}
                    </h2>
                    <p className="text-xs text-brand-muted/75">
                      {t("checkout.detailsInstruction")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-brand-forest mb-1.5">
                      {t("checkout.fullName")} <span className="text-brand-gold-dark">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      placeholder={t("checkout.fullName")}
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest mb-1.5">
                      <Phone className="h-3.5 w-3.5 text-brand-gold-dark" />
                      <span>
                        {t("checkout.phone")} <span className="text-brand-gold-dark">*</span>
                      </span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="017XX-XXXXXX"
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-brand-forest">
                      <MapPin className="h-3.5 w-3.5 text-brand-gold-dark" />
                      <span>
                        {t("checkout.deliveryLocation")}{" "}
                        <span className="text-brand-gold-dark">*</span>
                      </span>
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => {
                        setFormData({ ...formData, address: e.target.value });
                        setLocationError("");
                      }}
                      placeholder={t("checkout.deliveryAddressPlaceholder")}
                      className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50"
                    />
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={isLocating}
                      className="inline-flex items-center gap-2 rounded-full border border-brand-forest/20 bg-brand-cream px-4 py-2.5 text-xs font-semibold text-brand-forest hover:bg-brand-gold/40 disabled:opacity-60 cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {isLocating
                        ? t("checkout.gettingLocation")
                        : t("checkout.useCurrentLocation")}
                    </button>
                    {gpsCoordinates && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-muted">
                        <span>{t("checkout.locationSelected")}</span>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-brand-gold-dark underline underline-offset-2"
                        >
                          {t("checkout.viewMapLocation")}
                        </a>
                      </div>
                    )}
                    {locationError && (
                      <p role="alert" className="text-xs text-red-700">
                        {locationError}
                      </p>
                    )}
                  </div>

                <div>
                  <label className="block text-xs font-bold text-brand-forest mb-1.5">
                    {t("checkout.specialRequest")}
                  </label>
                  <textarea
                    rows={2}
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    placeholder={t("checkout.specialRequestPlaceholder")}
                    className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-2.5 text-sm text-brand-forest placeholder:text-brand-muted/45 focus:outline-none focus:border-brand-forest/50 resize-none"
                  />
                </div>
              </div>

              {/* Step 2: Payment Method */}
              {items.length > 0 &&
                !isLoadingPayments &&
                paymentMethods.length > 0 && (
                <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-8 shadow-[0_8px_28px_rgba(16,44,36,0.04)] space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-cream text-brand-forest flex items-center justify-center">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-brand-forest">
                        Payment Method
                      </h2>
                      <p className="text-xs text-brand-muted/75">
                        {t("checkout.paymentInstruction")}
                      </p>
                    </div>
                  </div>

                  {!isLoadingMethods &&
                    shippingMethods.length > 0 && (
                    <div className="flex flex-wrap gap-2 pb-2">
                      {shippingMethods.map((method) => {
                        const active = formData.shippingMethodId === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                shippingMethodId: method.id,
                              })
                            }
                            className={`rounded-full px-4 py-2 text-xs border transition-all cursor-pointer ${
                              active
                                ? "bg-brand-gold text-brand-forest border-brand-forest/60 font-semibold"
                                : "bg-brand-cream text-brand-muted border-brand-forest/15 hover:bg-brand-cream"
                            }`}
                          >
                            {method.name}
                            {method.base_rate > 0
                              ? ` (+${formatCurrency(method.base_rate)})`
                              : ` (${t("checkout.free")})`}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {paymentMethods.map((method) => {
                      const active = formData.paymentMethodId === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              paymentMethodId: method.id,
                            })
                          }
                          className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                            active
                              ? "border-brand-forest bg-brand-cream shadow-xs"
                              : "border-brand-forest/15 bg-brand-cream hover:border-brand-forest/40"
                          }`}
                        >
                          <p className="text-sm font-bold text-brand-forest">
                            {method.name}
                          </p>
                          {method.instructions && (
                            <p className="text-xs text-brand-muted/80 mt-1 line-clamp-2">
                              {method.instructions}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {requiresTrxId && (
                    <div>
                      <label className="block text-xs font-bold text-brand-forest mb-1.5">
                        {t("checkout.transactionId")} <span className="text-brand-gold-dark">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder={t("checkout.transactionIdPlaceholder")}
                        className="w-full rounded-xl bg-brand-cream border border-brand-forest/15 px-4 py-3 text-sm text-brand-forest focus:outline-none focus:border-brand-forest/50"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Coffee Order Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
              <div className="bg-white rounded-3xl border border-brand-forest/10 p-6 sm:p-7 shadow-[0_12px_36px_rgba(16,44,36,0.06)] space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-brand-forest/10">
                  <h2 className="text-xl font-semibold text-brand-forest">
                    {t("checkout.yourCoffeeOrder")}
                  </h2>
                  <Link
                    href="/shop"
                    className="text-xs font-semibold text-brand-gold-dark hover:underline"
                  >
                    {t("checkout.addMoreCoffee")}
                  </Link>
                </div>

                {/* Coffee Items with Quantity Controls */}
                <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
                  {items.length === 0 && (
                    <p className="text-sm text-brand-muted/80">
                      {t("checkout.browseCoffeeDescription")}
                    </p>
                  )}
                  {items.map((item) => {
                    const unitPrice = item.salePrice ?? item.price;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3.5 pb-3.5 border-b border-brand-forest/8 last:border-0 last:pb-0"
                      >
                        <img
                          src={item.image || "/placeholder.png"}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover bg-brand-cream-soft shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-brand-forest truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-brand-gold-dark font-semibold mt-0.5">
                            {formatCurrency(unitPrice)} {t("checkout.each")}
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <div className="inline-flex items-center rounded-full border border-brand-forest/15 bg-brand-cream">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                aria-label={t("checkout.decreaseCoffeeQuantity")}
                                className="w-6 h-6 flex items-center justify-center text-brand-forest hover:bg-brand-cream rounded-full cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-brand-forest">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                aria-label={t("checkout.increaseCoffeeQuantity")}
                                className="w-6 h-6 flex items-center justify-center text-brand-forest hover:bg-brand-cream rounded-full cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={t("cart.removeItem")}
                              className="text-brand-muted/50 hover:text-destructive transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold text-brand-forest">
                            {formatCurrency(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-brand-cream border border-brand-forest/10 p-3.5 text-xs text-brand-forest space-y-1">
                    <p className="font-bold text-brand-gold-dark uppercase tracking-wider text-[10px]">
                      {t("checkout.deliveryOrder")}
                    </p>
                    <div className="space-y-1">
                      <p className="font-medium">
                        {formData.address.trim() ||
                          (gpsCoordinates
                            ? t("checkout.locationSelected")
                            : t("checkout.deliveryLocationRequired"))}
                      </p>
                      {mapsUrl && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-brand-gold-dark underline underline-offset-2"
                        >
                          {t("checkout.viewMapLocation")}
                        </a>
                      )}
                    </div>
                </div>

                {/* Coupon */}
                {items.length > 0 && <CouponInput
                  subtotal={subtotal}
                  appliedCoupon={appliedCoupon}
                  discountAmount={discountAmount}
                  onApply={(coupon, discount) => {
                    setAppliedCoupon(coupon);
                    setDiscountAmount(discount);
                  }}
                  onRemove={() => {
                    setAppliedCoupon(null);
                    setDiscountAmount(0);
                  }}
                />}

                {/* Totals */}
                <div className="space-y-2 pt-3 border-t border-brand-forest/10 text-sm">
                  <div className="flex justify-between text-brand-muted">
                    <span>{t("cart.subtotal")}</span>
                    <span className="font-semibold text-brand-forest">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>{t("checkout.couponDiscount")}</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-brand-muted">
                    <span>
                      {t("checkout.deliveryOrder")}
                    </span>
                    <span className="font-semibold text-brand-forest">
                      {shippingCost > 0 ? formatCurrency(shippingCost) : t("checkout.free")}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-brand-forest pt-2 border-t border-brand-forest/10">
                    <span>{t("cart.total")}</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={createOrder.isPending || items.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-forest hover:bg-brand-forest-soft text-brand-gold px-6 py-4 text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <span>
                    {createOrder.isPending
                      ? t("checkout.confirmingOrder")
                      : t("checkout.confirmDeliveryOrder")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-brand-muted/70">
                  <Lock className="h-3 w-3" />
                  <span>{t("checkout.secureConfirmation")}</span>
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
