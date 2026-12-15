"use client";
import React, { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { Category, Product } from "@/hooks/useShopData";
import { ArrowUpRight, ShoppingCart, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useProductRatingStats, useHideStockMap } from "@/hooks/useProductReviews";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  product: Product & { category?: Category | null };
}

export function ProductCard({ product }: ProductCardProps) {
  const { t, formatCurrency } = useSiteSettings();
  const { addItem } = useCart();
  const { getProductRating } = useProductRatingStats();
  const { data: hideStockMap = {} } = useHideStockMap();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const [isHovered, setIsHovered] = useState(false);

  // Swipe handlers for mobile
  const minSwipeDistance = 50;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    } else if (isRightSwipe && product.images && product.images.length > 1) {
      setCurrentImageIndex((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
    }
  };

  const ratingInfo = getProductRating(product.id);
  const ratingValue = ratingInfo.avgRating;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isStockHidden = hideStockMap[product.id] ?? (product as any)?.hide_stock ?? false;
  const isOutOfStock = product.stock <= 0 || isStockHidden;
  const productName = product.name;

  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0;
  const availableSizes = product.variant_sizes || [];

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.is_variable && product.has_variants) return;

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      salePrice: product.sale_price || undefined,
      image: product.images[0] || "/placeholder.svg",
      quantity: 1,
      stock: product.stock || 10,
    });

    toast.success(t("product.addedToCart") || "Product added to cart", {
      description: `1x ${productName}`,
    });
  };

  const mainImage = product.images?.[currentImageIndex] || product.images?.[0] || "/placeholder.svg";
  const hoverImage = product.images?.[1] && isHovered ? product.images[1] : null;
  const needsOptions = product.is_variable && product.has_variants;

  return (
    <article
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/70 bg-card p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-forest/20 hover:shadow-lg hover:shadow-brand-forest/10 sm:rounded-2xl sm:p-3"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="relative aspect-square overflow-hidden rounded-lg bg-brand-cream sm:rounded-xl"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Link
          href={`/products/${product.slug}`}
          aria-label={`View ${productName}`}
          className="absolute inset-0"
        >
          <Image
            src={hoverImage || mainImage}
            alt={productName}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            height={480}
            width={480}
            loading="lazy"
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 20vw"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 z-10 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
          {product.is_new && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-brand-forest shadow-sm backdrop-blur sm:text-[10px]">
              New
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-full bg-brand-forest px-2.5 py-1 text-[9px] font-bold text-white shadow-sm sm:text-[10px]">
              Save {discountPercent}%
            </span>
          )}
        </div>

        <WishlistButton
          productId={product.id}
          size="sm"
          className="absolute right-2 top-2 z-20 h-8 w-8 border border-white/70 bg-white/90 text-brand-forest shadow-sm backdrop-blur transition-transform hover:scale-105 sm:right-3 sm:top-3"
        />

        {isOutOfStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-brand-forest/35 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-forest shadow-sm">
              {t("product.outOfStock")}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pb-0.5 pt-3 sm:px-1 sm:pt-3.5">
        {product.category?.name && (
          <p className="mb-1 truncate text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-[10px]">
            {product.category.name}
          </p>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="min-w-0 rounded-sm transition-colors hover:text-brand-forest"
        >
          <h3 className="truncate font-sans text-[13px] font-semibold leading-5 text-foreground sm:text-sm">
            {productName}
          </h3>
        </Link>

        <div
          className="mt-1.5 flex min-h-4 items-center gap-1.5"
          aria-label={`Rated ${ratingValue.toFixed(1)} out of 5`}
        >
          <span className="flex items-center gap-0.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3 w-3 ${
                  star <= Math.round(ratingValue)
                    ? "fill-brand-gold text-brand-gold"
                    : "fill-muted/20 text-border"
                }`}
              />
            ))}
          </span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {ratingValue.toFixed(1)}
          </span>
        </div>

        <div className="mt-2 flex min-h-5 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {hasDiscount && (
            <span className="text-[10px] font-medium text-muted-foreground line-through sm:text-xs">
              {formatCurrency(product.price)}
            </span>
          )}
          <span
            className={`text-sm font-bold sm:text-base ${
              hasDiscount ? "text-brand-forest" : "text-foreground"
            }`}
          >
            {formatCurrency(hasDiscount ? product.sale_price! : product.price)}
          </span>
        </div>

        {(availableSizes.length > 0 || needsOptions) && (
          <div className="mt-2 flex min-h-7 items-center gap-1 overflow-hidden">
            {availableSizes.length > 0 ? (
              <>
                <span className="mr-0.5 shrink-0 text-[9px] font-medium text-muted-foreground">
                  Size
                </span>
                {availableSizes.slice(0, 5).map((size) => (
                  <span
                    key={size}
                    className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border border-border bg-background px-1.5 text-[9px] font-semibold text-foreground sm:text-[10px]"
                  >
                    {size}
                  </span>
                ))}
                {availableSizes.length > 5 && (
                  <span className="shrink-0 text-[9px] text-muted-foreground">
                    +{availableSizes.length - 5}
                  </span>
                )}
              </>
            ) : (
              <span className="text-[9px] font-medium text-muted-foreground">
                Options available
              </span>
            )}
          </div>
        )}

        {needsOptions ? (
          <Link
            href={`/products/${product.slug}`}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-brand-forest/20 bg-white px-2 text-[10px] font-semibold text-brand-forest transition-colors hover:border-brand-forest hover:bg-brand-forest hover:text-white sm:text-xs"
          >
            Choose options <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCartClick}
            disabled={isOutOfStock}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-forest px-2 text-[10px] font-semibold text-white transition-colors hover:bg-brand-forest-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground sm:text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {t("product.addToCart")}
          </button>
        )}
      </div>
    </article>
  );
}
