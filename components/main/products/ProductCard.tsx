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
      className="group flex h-full flex-col bg-transparent transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="relative aspect-[10/11] overflow-hidden rounded-xl bg-secondary/40"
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

        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-col items-start gap-1.5">
          {hasDiscount ? (
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-brand-forest shadow-sm backdrop-blur sm:text-xs">
              {discountPercent}% off
            </span>
          ) : product.is_new ? (
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-brand-forest shadow-sm backdrop-blur sm:text-xs">
              New
            </span>
          ) : null}
        </div>

        <WishlistButton
          productId={product.id}
          size="sm"
          className="absolute right-2.5 top-2.5 z-20 h-8 w-8 border border-white/70 bg-white/90 text-brand-forest shadow-sm backdrop-blur transition-transform hover:scale-105"
        />

        {isOutOfStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-brand-forest/35 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-forest shadow-sm">
              {t("product.outOfStock")}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3">
        {product.category?.name && (
          <p className="truncate text-xs font-medium text-muted-foreground">
            {product.category.name}
          </p>
        )}

        <div className="mt-1 flex items-center justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="min-w-0 flex-1 transition-colors hover:text-brand-forest"
          >
            <h3 className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
              {productName}
            </h3>
          </Link>
          <div
            className="flex shrink-0 items-center gap-1"
            aria-label={`Rated ${ratingValue.toFixed(1)} out of 5`}
          >
            <Star className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" aria-hidden="true" />
            <span className="text-xs font-semibold text-foreground">
              {ratingValue.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-bold text-foreground sm:text-[15px]">
            {formatCurrency(hasDiscount ? product.sale_price! : product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs font-medium text-muted-foreground line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        {(availableSizes.length > 0 || needsOptions) && (
          <div className="mt-2 flex min-h-6 items-center gap-1 overflow-hidden">
            {availableSizes.length > 0 ? (
              <>
                <span className="mr-0.5 shrink-0 text-[10px] font-medium text-muted-foreground">
                  Size
                </span>
                {availableSizes.slice(0, 5).map((size) => (
                  <span
                    key={size}
                    className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded border border-border bg-background px-1.5 text-[10px] font-semibold text-foreground"
                  >
                    {size}
                  </span>
                ))}
                {availableSizes.length > 5 && (
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    +{availableSizes.length - 5}
                  </span>
                )}
              </>
            ) : (
              <span className="text-[10px] font-medium text-muted-foreground">
                Options available
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-3">
          {needsOptions ? (
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-forest px-3 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-brand-forest-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
            >
              Order Now
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleAddToCartClick}
              disabled={isOutOfStock}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-forest px-3 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-brand-forest-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Order Now
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
