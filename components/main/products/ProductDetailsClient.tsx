"use client";

import { ProductCard } from "@/components/main/products/ProductCard";
import { VariantSelector } from "@/components/main/products/VariantSelector";
import { WishlistButton } from "@/components/main/products/WishlistButton";
import { ReviewForm } from "@/components/main/ReviewForm";
import { ReviewList } from "@/components/main/ReviewList";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  useProductReviews,
  useProductRatingStats,
  useHideStockMap,
} from "@/hooks/useProductReviews";
import { useProduct, useRelatedProducts } from "@/hooks/useShopData";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useProductVariants } from "@/hooks/useVariants";
import { trackAddToCart, trackViewContent } from "@/lib/facebook-pixel";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

export default function ProductDetailsClient() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { addItem } = useCart();
  const { t, formatCurrency, settings } = useSiteSettings();
  const { data: product, isLoading } = useProduct(slug || "");
  const productName = product?.name || "";
  const { data: relatedProducts = [] } = useRelatedProducts(product);
  const { data: variants = [] } = useProductVariants(product?.id || "");
  const { data: reviews = [] } = useProductReviews(product?.id || "", true);
  const [selectedImage, setSelectedImage] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"description" | "additional" | "reviews">("description");
  const isMobile = useIsMobile();
  const productImageCount = product?.images.length ?? 0;
  const { data: storeSettings } = useStoreSettings();
  const selectableVariants = useMemo(
    () =>
      variants.filter(
        (variant) =>
          variant.is_active && Boolean(variant.size?.trim() || variant.color?.trim()),
      ),
    [variants],
  );
  const hasVariants = selectableVariants.length > 0 && Boolean(product?.is_variable);

  useEffect(() => {
    if (!isMobile || productImageCount < 2) return;

    const intervalId = window.setInterval(() => {
      setSelectedImage((current) => (current + 1) % productImageCount);
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [isMobile, productImageCount, selectedImage]);
  const selectedVariant = useMemo(() => {
    if (!hasVariants || (!selectedSize && !selectedColor)) return null;

    return (
      selectableVariants.find((variant) => {
        const colors =
          variant.color
            ?.split(",")
            .map((color) => color.trim().toLowerCase()) || [];
        return (
          variant.is_active &&
          (selectedSize ? variant.size === selectedSize : !variant.size) &&
          (selectedColor
            ? colors.includes(selectedColor.toLowerCase())
            : !variant.color)
        );
      }) || null
    );
  }, [hasVariants, selectableVariants, selectedColor, selectedSize]);

  const whatsappEnabled =
    storeSettings?.whatsapp_order_enabled === "true" &&
    !!storeSettings?.whatsapp_number;

  useEffect(() => {
    if (product) {
      trackViewContent({
        contentId: product.id,
        contentName: product.name,
        value: product.sale_price || product.price,
        currency: settings.currency_code,
      });
    }
  }, [product, settings.currency_code]);

  useEffect(() => {
    if (productName) document.title = `${productName} | Suyeb Online Sports`;
  }, [productName]);

  const effectivePrice = useMemo(
    () => product?.sale_price || product?.price || 0,
    [product],
  );
  const whatsappOrderUrl =
    whatsappEnabled && product && storeSettings
      ? `https://wa.me/${storeSettings.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi, I want to order:\n\n*${product.name}*\nPrice: ${formatCurrency(effectivePrice)}\nQuantity: ${quantity}${selectedVariant ? `\nVariant: ${[selectedVariant.size, selectedVariant.color].filter(Boolean).join(" / ")}` : ""}\n\nPlease confirm my order.`)}`
      : null;

  const effectiveStock = hasVariants
    ? selectedVariant?.stock ?? product?.stock ?? 0
    : product?.stock ?? 0;

  const { getProductRating } = useProductRatingStats();
  const { data: hideStockMap = {} } = useHideStockMap();

  const isStockHidden = product
    ? hideStockMap[product.id] ?? (product as any)?.hide_stock ?? false
    : false;
  const isOutOfStock = effectiveStock <= 0 || isStockHidden;

  const avgRating = useMemo(() => {
    if (product) {
      const ratingInfo = getProductRating(product.id);
      if (ratingInfo.avgRating > 0) return ratingInfo.avgRating;
    }
    if (reviews.length === 0) return 5.0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [product, reviews, getProductRating]);

  if (isLoading) {
    return (
      <div className="container-shop section-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl bg-muted animate-pulse" />
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-20 h-20 rounded-xl bg-muted animate-pulse"
                />
              ))}
            </div>
          </div>
          <div className="space-y-5">
            <div className="h-5 bg-muted rounded animate-pulse w-1/4" />
            <div className="h-10 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-8 bg-muted rounded animate-pulse w-1/3" />
            <div className="h-px bg-border" />
            <div className="h-20 bg-muted rounded animate-pulse" />
            <div className="h-12 bg-muted rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-shop section-padding text-center py-20">
        <h1 className="text-2xl font-bold mb-4">{t("common.noResults")}</h1>
        <Link
          href="/shop"
          className="text-accent font-semibold hover:underline"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    );
  }

  const hasDiscount = product.sale_price && product.sale_price < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.sale_price!) / product.price) * 100)
    : 0;

  const handleAddToCart = async () => {
    if (hasVariants && !selectedVariant) {
      toast.error(t("product.selectVariant"));
      return;
    }

    setIsAddingToCart(true);
    await new Promise((resolve) => setTimeout(resolve, 300));

    const variantOptions = [
      selectedVariant?.size,
      selectedColor || selectedVariant?.color,
    ].filter(Boolean);
    const unitPrice = product.price;
    const salePrice = product.sale_price || undefined;

    addItem({
      id: selectedVariant
        ? `${product.id}-${selectedVariant.id}`
        : product.id,
      productId: product.id,
      slug: product.slug,
      name: variantOptions.length
        ? `${productName} (${variantOptions.join(" / ")})`
        : productName,
      price: unitPrice,
      salePrice,
      image: product.images[0] || "/placeholder.svg",
      quantity,
      stock: selectedVariant?.stock ?? effectiveStock,
      variantId: selectedVariant?.id,
      variantInfo: {
        size: selectedVariant?.size,
        color: selectedColor || selectedVariant?.color,
      },
    });

    trackAddToCart({
      contentId: product.id,
      contentName: product.name,
      value: (salePrice ?? unitPrice) * quantity,
      currency: settings.currency_code,
      quantity,
    });

    toast.success(t("product.addedToCart") || "Product added to cart", {
      description: `${quantity}x ${productName}`,
    });

    setIsAddingToCart(false);
  };

  const handleBuyNow = async () => {
    if (hasVariants && !selectedVariant) {
      toast.error(t("product.selectVariant"));
      return;
    }

    setIsBuyingNow(true);

    const variantOptions = [
      selectedVariant?.size,
      selectedColor || selectedVariant?.color,
    ].filter(Boolean);
    const unitPrice = product.price;
    const salePrice = product.sale_price || undefined;

    addItem({
      id: selectedVariant
        ? `${product.id}-${selectedVariant.id}`
        : product.id,
      productId: product.id,
      slug: product.slug,
      name: variantOptions.length
        ? `${productName} (${variantOptions.join(" / ")})`
        : productName,
      price: unitPrice,
      salePrice,
      image: product.images[0] || "/placeholder.svg",
      quantity,
      stock: selectedVariant?.stock ?? effectiveStock,
      variantId: selectedVariant?.id,
      variantInfo: {
        size: selectedVariant?.size,
        color: selectedColor || selectedVariant?.color,
      },
    });

    trackAddToCart({
      contentId: product.id,
      contentName: product.name,
      value: (salePrice ?? unitPrice) * quantity,
      currency: settings.currency_code,
      quantity,
    });

    router.push("/checkout?mode=buynow");
  };

  const productSchema = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": productName,
    "image": product.images || [],
    "description": product.description || product.short_description || t("product.defaultDescription"),
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": "Suyeb Online Sports",
    },
    "offers": {
      "@type": "Offer",
      "url": `${process.env.NEXT_PUBLIC_SITE_URL || "https://suyeb-online-sports.vercel.app"}/products/${product.slug}`,
      "priceCurrency": settings.currency_code || "BDT",
      "price": product.sale_price || product.price,
      "availability": effectiveStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />

      <div
        className={`container-shop section-padding pt-6 md:pt-10 ${isMobile ? "pb-28" : ""}`}
      >
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-6 flex-wrap select-none">
          <Link href="/" className="hover:text-foreground transition-colors">
            {t("nav.home")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href="/shop"
            className="hover:text-foreground transition-colors"
          >
            {t("nav.shop")}
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="hover:text-foreground transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-accent" />
          <span className="text-foreground font-bold line-clamp-1">
            {productName}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
          {/* Product Gallery Section */}
          <div className="-mx-3 w-[calc(100%+1.5rem)] max-w-none sm:-mx-5 sm:w-[calc(100%+2.5rem)] md:mx-0 md:w-full lg:sticky lg:top-24 lg:max-w-[620px] lg:justify-self-end lg:self-start">
            <div className="grid gap-3 lg:grid-cols-[76px_minmax(0,1fr)] lg:items-start">
              <div
                className="group relative aspect-square touch-pan-y cursor-zoom-in overflow-hidden border-y border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md lg:col-start-2 lg:rounded-2xl lg:border"
                onTouchStart={(event) => {
                  touchStartX.current = event.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(event) => {
                  const startX = touchStartX.current;
                  touchStartX.current = null;
                  if (startX === null || productImageCount < 2) return;

                  const swipeDistance = event.changedTouches[0].clientX - startX;
                  if (Math.abs(swipeDistance) < 40) return;

                  setSelectedImage((current) =>
                    (current + (swipeDistance < 0 ? 1 : -1) + productImageCount) %
                    productImageCount,
                  );
                }}
                onTouchCancel={() => {
                  touchStartX.current = null;
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  const img = e.currentTarget.querySelector("img");
                  if (img) {
                    img.style.transformOrigin = `${x}% ${y}%`;
                  }
                }}
              >
                {hasDiscount && (
                  <div className="absolute top-3.5 left-3.5 z-20 bg-destructive text-destructive-foreground px-3 py-1 text-xs font-extrabold rounded-lg shadow-sm tracking-wide">
                    -{discountPercent}% {t("product.sale")}
                  </div>
                )}

                <div className="absolute top-3.5 right-3.5 z-20">
                  <WishlistButton productId={product.id} size="md" className="bg-background/90 backdrop-blur-md border border-border/60 shadow-sm" />
                </div>

                <Image
                  key={selectedImage}
                  src={product.images[selectedImage] || "/placeholder.svg"}
                  alt={productName}
                  height={700}
                  width={700}
                  priority
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.8] motion-reduce:animate-none animate-in fade-in duration-500"
                />
              </div>

              {product.images.length > 1 && (
                <div
                  className="flex items-center justify-center gap-2 pt-3 md:hidden"
                  role="group"
                  aria-label="Product image gallery"
                >
                  {product.images.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      onClick={() => setSelectedImage(index)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        selectedImage === index
                          ? "w-6 bg-accent"
                          : "w-2 bg-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              )}

              {product.images.length > 1 && (
                <div className="hidden gap-3 overflow-x-auto pb-1 scrollbar-none md:flex lg:col-start-1 lg:row-start-1 lg:max-h-[520px] lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:pr-1">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      onClick={() => setSelectedImage(index)}
                      className={`h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 cursor-pointer ${selectedImage === index
                        ? "border-accent ring-2 ring-accent/30 shadow-sm"
                        : "border-border/60 opacity-80 hover:border-accent/40 hover:opacity-100"
                        }`}
                    >
                      <Image
                        src={image}
                        alt={`${productName} thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                        width={72}
                        height={72}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Info & Action Details */}
          <div className="space-y-6">
            <div className="space-y-3">
              {product.category && (
                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent uppercase tracking-wider hover:bg-accent/20 transition-colors"
                >
                  <span>{product.category.name}</span>
                </Link>
              )}

              <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-foreground">
                {productName}
              </h1>

              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${star <= Math.round(avgRating || 5)
                        ? "fill-amber-400 text-amber-400"
                        : "text-border fill-muted/20"
                        }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-foreground">
                  {(avgRating || 5.0).toFixed(1)}
                </span>
                <span className="text-xs text-muted-foreground font-medium">
                  ({reviews.length}{" "}
                  {t(reviews.length === 1 ? "product.customerReview" : "product.verifiedReviews")})
                </span>
              </div>
            </div>

            <div className="bg-card border border-border/80 rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-baseline gap-3">
                {hasDiscount ? (
                  <>
                    <span className="text-3xl md:text-4xl font-black text-foreground">
                      {formatCurrency(product.sale_price!)}
                    </span>
                    <span className="text-lg text-muted-foreground/70 line-through font-semibold">
                      {formatCurrency(product.price)}
                    </span>
                    <span className="bg-destructive/10 text-destructive border border-destructive/20 px-2.5 py-1 text-xs font-extrabold rounded-lg">
                      {t("common.save")} {formatCurrency(product.price - product.sale_price!)}
                    </span>
                  </>
                ) : (
                  <span className="text-3xl md:text-4xl font-black text-foreground">
                    {formatCurrency(product.price)}
                  </span>
                )}
              </div>

              {!isStockHidden && (
                <div className="flex items-center justify-between text-xs font-semibold pt-1 border-t border-border/40">
                  <div className="flex items-center gap-2">
                    {effectiveStock > 0 ? (
                      <>
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <span className="text-emerald-600 font-bold">
                          {t("product.inStock")} ({effectiveStock} {t("product.available")})
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="h-2.5 w-2.5 rounded-full bg-destructive" />
                        <span className="text-destructive font-bold">{t("product.outOfStock")}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                    <span>{t("product.freshlyPrepared")}</span>
                  </div>
                </div>
              )}
            </div>

            {hasVariants && (
              <div className="bg-card border border-border/50 rounded-2xl p-4.5 shadow-2xs">
                <VariantSelector
                  variants={selectableVariants}
                  selectedSize={selectedSize}
                  onSizeSelect={setSelectedSize}
                  selectedColor={selectedColor}
                  onColorSelect={setSelectedColor}
                />
              </div>
            )}

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-foreground uppercase tracking-wider">{t("product.quantityShort")}</span>
                  <div className="inline-flex items-center border border-border/80 rounded-xl overflow-hidden bg-card">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-none hover:bg-secondary cursor-pointer"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <div className="h-10 w-12 flex items-center justify-center text-sm font-bold border-x border-border/80">
                      {quantity}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-none hover:bg-secondary cursor-pointer"
                      onClick={() =>
                        setQuantity(Math.min(effectiveStock, quantity + 1))
                      }
                      disabled={quantity >= effectiveStock}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
              </div>

              {whatsappOrderUrl && (
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white transition-colors hover:bg-[#1fb855] md:hidden"
                >
                  <MessageCircle className="h-5 w-5 fill-white" />
                  <span>{t("product.orderViaWhatsApp")}</span>
                </a>
              )}

              <div className="hidden md:flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-13 rounded-xl font-bold text-sm border-border/90 hover:border-accent hover:bg-accent/10 hover:text-accent transition-all gap-2 cursor-pointer"
                    onClick={handleAddToCart}
                    disabled={
                      isAddingToCart ||
                      isOutOfStock ||
                      (hasVariants && !selectedVariant)
                    }
                  >
                    {isAddingToCart ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <ShoppingBag className="h-5 w-5 text-accent" />
                    )}
                    <span>{isOutOfStock ? t("product.stockOut") : t("product.addToCart")}</span>
                  </Button>

                  <Button
                    size="lg"
                    className="btn-accent h-13 rounded-xl font-extrabold text-sm shadow-md hover:shadow-lg hover:shadow-accent/20 active:scale-95 transition-all gap-2 cursor-pointer"
                    onClick={handleBuyNow}
                    disabled={
                      isBuyingNow ||
                      isOutOfStock ||
                      (hasVariants && !selectedVariant)
                    }
                  >
                    {isBuyingNow ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Zap className="h-5 w-5" />
                    )}
                    <span>{isOutOfStock ? t("product.stockOut") : t("product.orderNow")}</span>
                  </Button>
                </div>

                {whatsappOrderUrl && (
                  <a
                    href={whatsappOrderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2.5 w-full py-3.5 px-6 bg-[#25D366] hover:bg-[#1fb855] text-white rounded-xl font-bold text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
                  >
                    <MessageCircle className="h-5 w-5 fill-white" />
                    <span>{t("product.orderViaWhatsApp")}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="flex flex-col items-center text-center gap-1.5 p-3.5 rounded-2xl bg-brand-cream border border-brand-forest/10">
                <Truck className="h-5 w-5 text-brand-forest" />
                <span className="text-[11px] font-bold text-brand-forest leading-tight">
                  {t("product.freshlyBrewed")}
                </span>
                <span className="text-[10px] text-brand-muted/80">{t("product.madeToOrder")}</span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5 p-3.5 rounded-2xl bg-brand-cream border border-brand-forest/10">
                <ShieldCheck className="h-5 w-5 text-brand-forest" />
                <span className="text-[11px] font-bold text-brand-forest leading-tight">
                  {t("product.arabica")}
                </span>
                <span className="text-[10px] text-brand-muted/80">{t("product.singleOriginBeans")}</span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5 p-3.5 rounded-2xl bg-brand-cream border border-brand-forest/10">
                <RefreshCw className="h-5 w-5 text-brand-forest" />
                <span className="text-[11px] font-bold text-brand-forest leading-tight">
                  {t("product.prepTime")}
                </span>
                <span className="text-[10px] text-brand-muted/80">{t("product.hotFresh")}</span>
              </div>

              <div className="flex flex-col items-center text-center gap-1.5 p-3.5 rounded-2xl bg-brand-cream border border-brand-forest/10">
                <CheckCircle2 className="h-5 w-5 text-brand-forest" />
                <span className="text-[11px] font-bold text-brand-forest leading-tight">
                  {t("product.dineInTakeaway")}
                </span>
                <span className="text-[10px] text-brand-muted/80">{t("product.cashOrCard")}</span>
              </div>
            </div>

            <div className="text-xs text-muted-foreground font-semibold flex items-center justify-between pt-1">
              <span>{t("product.skuLabel")} <strong className="text-foreground">{product.sku}</strong></span>
              <span>{t("product.categoryLabel")} <strong className="text-foreground">{product.category?.name || t("product.generalCategory")}</strong></span>
            </div>
          </div>
        </div>

        <div className="pt-10 mt-12 border-t border-border/80">
          <div className="flex items-center gap-2 border-b border-border/80 overflow-x-auto scrollbar-none mb-6">
            <button
              onClick={() => setActiveTab("description")}
              className={`px-6 py-3.5 text-sm font-extrabold transition-all relative border-b-2 cursor-pointer ${activeTab === "description"
                ? "border-accent text-accent bg-accent/5 rounded-t-xl"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
            >
              {t("product.description")}
            </button>

            <button
              onClick={() => setActiveTab("additional")}
              className={`px-6 py-3.5 text-sm font-extrabold transition-all relative border-b-2 cursor-pointer ${activeTab === "additional"
                ? "border-accent text-accent bg-accent/5 rounded-t-xl"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
            >
              {t("product.specifications")}
            </button>

            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-6 py-3.5 text-sm font-extrabold transition-all relative border-b-2 cursor-pointer ${activeTab === "reviews"
                ? "border-accent text-accent bg-accent/5 rounded-t-xl"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
            >
              {t("product.reviews")} ({reviews.length})
            </button>
          </div>

          {activeTab === "description" && (
            <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
              <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                {t("product.description")}
              </h2>
              <div className="text-muted-foreground text-sm md:text-base leading-relaxed whitespace-pre-line">
                {product.description || t("product.defaultDescription")}
              </div>
            </div>
          )}

          {activeTab === "additional" && (
            <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs">
              <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                {t("product.specifications")}
              </h2>
              <div className="rounded-xl overflow-hidden border border-border/60 max-w-2xl">
                <table className="w-full text-sm">
                  <tbody>
                    <tr className="bg-secondary/30 border-b border-border/40">
                      <td className="py-3 px-4 font-bold text-foreground w-1/3">{t("product.sku")}</td>
                      <td className="py-3 px-4 text-muted-foreground font-medium">{product.sku}</td>
                    </tr>
                    <tr className="bg-card border-b border-border/40">
                      <td className="py-3 px-4 font-bold text-foreground">{t("product.category")}</td>
                      <td className="py-3 px-4 text-muted-foreground font-medium">{product.category?.name || t("product.generalCategory")}</td>
                    </tr>
                    <tr className="bg-secondary/30 border-b border-border/40">
                      <td className="py-3 px-4 font-bold text-foreground">{t("product.stockStatus")}</td>
                      <td className="py-3 px-4 text-muted-foreground font-medium">{product.stock || 0} {t("product.available")}</td>
                    </tr>
                    {(product as any).specifications &&
                      Array.isArray((product as any).specifications) &&
                      ((product as any).specifications as { label: string; value: string }[]).map((spec, i) => (
                        <tr key={i} className={`${i % 2 === 0 ? "bg-card" : "bg-secondary/30"} border-b border-border/40`}>
                          <td className="py-3 px-4 font-bold text-foreground">{spec.label}</td>
                          <td className="py-3 px-4 text-muted-foreground font-medium">{spec.value}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="bg-card border border-border/80 rounded-2xl p-6 sm:p-8 space-y-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                    {t("product.customerReviews")} ({reviews.length})
                  </h2>
                  <p className="text-xs text-muted-foreground font-medium mt-1">
                    {t("product.reviewPrompt")}
                  </p>
                </div>
              </div>

              <div className="bg-secondary/40 rounded-2xl p-6 border border-border/60 space-y-4">
                <h3 className="text-base font-bold text-foreground">{t("product.writeReview")}</h3>
                <ReviewForm
                  productId={product.id}
                  productName={productName}
                  onSuccess={() => { }}
                />
              </div>

              <ReviewList reviews={reviews} />
            </div>
          )}
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-10 border-t border-border/60">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
                  {t("product.relatedProducts")}
                </h2>
                <p className="text-xs text-muted-foreground font-medium mt-1">
                  {t("product.recommendationsDescription")}
                </p>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold text-accent hover:underline"
              >
                {t("common.viewAll")} →
              </Link>
            </div>
            <div className="product-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {relatedProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {isMobile && product && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border/80 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden shadow-lg">
          <div className="mx-auto flex max-w-md flex-col gap-2">
            <div className="flex items-center gap-2">
              <Link
                href="/shop"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-secondary/80 text-foreground transition-colors hover:bg-secondary"
                aria-label={t("product.goToShop")}
              >
                <Store className="h-5 w-5" />
              </Link>

              <Button
                variant="outline"
                className="h-12 flex-1 gap-1.5 rounded-xl border-border/90 text-xs font-bold"
                onClick={handleAddToCart}
                disabled={
                  isAddingToCart ||
                  isOutOfStock ||
                  (hasVariants && !selectedVariant)
                }
              >
                {isAddingToCart ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4 text-accent" />
                )}
                <span>{isOutOfStock ? t("product.stockOut") : t("product.addToCart")}</span>
              </Button>

              <Button
                className="btn-accent h-12 flex-1 gap-1.5 rounded-xl text-xs font-extrabold shadow-md"
                onClick={handleBuyNow}
                disabled={
                  isBuyingNow ||
                  isOutOfStock ||
                  (hasVariants && !selectedVariant)
                }
              >
                {isBuyingNow ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Zap className="h-4 w-4" />
                )}
                <span>{isOutOfStock ? t("product.stockOut") : t("product.orderNow")}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
