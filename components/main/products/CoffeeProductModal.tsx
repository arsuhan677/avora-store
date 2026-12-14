"use client";

import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { Category, Product } from "@/hooks/useShopData";
import { ArrowRight, Minus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type ModalProduct = Omit<Product, "category"> & {
  category?: Category | null;
};

interface CoffeeProductModalProps {
  product: ModalProduct | null;
  onClose: () => void;
}

export function CoffeeProductModal({ product, onClose }: CoffeeProductModalProps) {
  const { addItem } = useCart();
  const { t, formatCurrency } = useSiteSettings();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const imageUrl =
    (Array.isArray(product.images) && product.images[0]) ||
    "/placeholder.png";
  const displayPrice =
    product.sale_price && product.sale_price < product.price
      ? product.sale_price
      : product.price;
  const productName = product.name;

  const handleOrderNow = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.sale_price || undefined,
      image: imageUrl,
      quantity,
      stock: product.stock ?? 99,
    });
    onClose();
    router.push("/checkout");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={productName}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-brand-forest/10 bg-white shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {/* Product Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-brand-cream-soft">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.category?.name && (
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand-gold-dark bg-brand-cream px-3 py-1 rounded-full mb-2">
                  {product.category.name}
                </span>
              )}
              <h3 className="text-2xl font-bold text-brand-forest leading-snug">
                {productName}
              </h3>
            </div>

            <div className="text-right shrink-0 pt-1">
              <span className="text-2xl font-bold text-brand-forest">
                {formatCurrency(displayPrice)}
              </span>
              {product.sale_price && product.sale_price < product.price && (
                <div className="text-xs text-brand-muted/50 line-through">
                  {formatCurrency(product.price)}
                </div>
              )}
            </div>
          </div>

          {product.description ? (
            <p className="text-sm text-brand-muted/90 leading-relaxed pt-2 border-t border-brand-forest/10">
              {product.description}
            </p>
          ) : (
            <p className="text-sm text-brand-muted/70 italic pt-2 border-t border-brand-forest/10">
              {t("coffee.modal.freshPrepared")}
            </p>
          )}

          {/* Quantity Selector + Order Now Button */}
          <div className="flex items-center justify-between gap-3 pt-3">
            <div className="inline-flex items-center rounded-full border border-brand-forest/15 bg-brand-cream p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={t("coffee.modal.decreaseQuantity")}
                className="w-8 h-8 rounded-full flex items-center justify-center text-brand-forest hover:bg-brand-cream transition-colors cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-9 text-center text-sm font-bold text-brand-forest">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label={t("coffee.modal.increaseQuantity")}
                className="w-8 h-8 rounded-full flex items-center justify-center text-brand-forest hover:bg-brand-cream transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleOrderNow}
              aria-label={`${t("product.orderNow")} ${formatCurrency(displayPrice * quantity)}`}
              className="inline-flex min-h-16 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-forest px-3 py-2.5 text-sm font-semibold text-brand-gold shadow-md transition-all duration-300 hover:scale-[1.01] hover:bg-brand-forest-soft hover:shadow-lg active:scale-95 sm:rounded-full sm:px-6 sm:py-3.5"
            >
              <span className="flex min-w-0 flex-col items-center leading-tight sm:block">
                <span>{t("product.orderNow")}</span>
                <span className="mt-1 text-xs font-medium text-brand-gold/80 sm:mt-0 sm:text-sm sm:font-semibold sm:text-brand-gold">
                  <span className="hidden sm:inline"> &bull; </span>
                  {formatCurrency(displayPrice * quantity)}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
