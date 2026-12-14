"use client";

import { useCategories, useProducts } from "@/hooks/useShopData";
import { ArrowRight, ArrowUpRight, Coffee, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoffeeProductModal, ModalProduct } from "../products/CoffeeProductModal";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const MAX_HOME_PRODUCTS = 16;

export function CoffeeProductsSection() {
  const { t, formatCurrency } = useSiteSettings();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ModalProduct | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cardsVisible, setCardsVisible] = useState(false);

  useEffect(() => {
    if (productsLoading) return;
    const el = gridRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productsLoading, products.length, selectedCategoryId]);

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") return products;
    return products.filter(
      (product) =>
        product.category_id === selectedCategoryId ||
        product.category?.id === selectedCategoryId
    );
  }, [products, selectedCategoryId]);

  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, MAX_HOME_PRODUCTS);
  }, [filteredProducts]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((product) => {
      const categoryId = product.category_id || product.category?.id;
      if (categoryId) {
        counts.set(categoryId, (counts.get(categoryId) || 0) + 1);
      }
    });
    return counts;
  }, [products]);

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
  };

  return (
    <section className="relative w-full overflow-hidden bg-brand-cream pt-20 pb-3 md:pt-28 md:pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full border border-brand-gold/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-brand-forest/5"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white/70 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-forest">
              <Sparkles className="h-3.5 w-3.5 text-brand-gold-dark" />
              {t("coffee.products.eyebrow")}
            </p>
            <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-brand-forest sm:text-4xl md:text-5xl">
              {t("coffee.products.title")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-brand-muted sm:text-base">
              {t("coffee.products.description")}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-brand-forest/10 bg-white/70 px-4 py-3 md:self-auto">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-forest text-brand-gold">
              <Coffee className="h-5 w-5" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight text-brand-forest">
                {productsLoading ? "—" : products.length}
              </p>
              <p className="text-xs text-brand-muted">
                {t("coffee.products.freshFavorites")}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-3xl border border-brand-forest/10 bg-white/70 p-4 shadow-sm shadow-brand-forest/5 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-brand-forest">
                {t("coffee.products.browse")}
              </p>
              <p className="mt-1 text-xs text-brand-muted">
                {t("coffee.products.pick")}
              </p>
            </div>
            <p
              aria-live="polite"
              className="shrink-0 text-xs font-medium text-brand-muted"
            >
              {productsLoading
                ? t("coffee.products.loading")
                : `${filteredProducts.length} ${t(
                    filteredProducts.length === 1
                      ? "coffee.products.item"
                      : "coffee.products.items",
                  )}`}
            </p>
          </div>

          <div
            aria-label={t("coffee.products.filterLabel")}
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar"
            role="group"
          >
            <button
              type="button"
              aria-pressed={selectedCategoryId === "all"}
              onClick={() => handleCategoryChange("all")}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                selectedCategoryId === "all"
                  ? "border-brand-forest bg-brand-forest text-brand-gold shadow-md shadow-brand-forest/15"
                  : "border-brand-forest/10 bg-brand-cream text-brand-forest/75 hover:border-brand-gold/60 hover:bg-brand-gold-light/40"
              }`}
            >
              {t("coffee.products.all")}
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  selectedCategoryId === "all"
                    ? "bg-white/15 text-brand-gold-light"
                    : "bg-brand-forest/5 text-brand-muted"
                }`}
              >
                {productsLoading ? "—" : products.length}
              </span>
            </button>

            {!categoriesLoading &&
              categories.map((category) => {
                const isActive = selectedCategoryId === category.id;
                const count = categoryCounts.get(category.id) || 0;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-300 sm:text-sm ${
                      isActive
                        ? "border-brand-forest bg-brand-forest text-brand-gold shadow-md shadow-brand-forest/15"
                        : "border-brand-forest/10 bg-brand-cream text-brand-forest/75 hover:border-brand-gold/60 hover:bg-brand-gold-light/40"
                    }`}
                  >
                    {category.name}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        isActive
                          ? "bg-white/15 text-brand-gold-light"
                          : "bg-brand-forest/5 text-brand-muted"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-brand-forest/5 bg-white p-3 shadow-sm"
              >
                <div className="aspect-[4/3] animate-pulse rounded-2xl bg-brand-forest/5" />
                <div className="space-y-3 p-2 pt-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-brand-forest/5" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-brand-forest/5" />
                  <div className="mt-5 h-8 animate-pulse rounded-xl bg-brand-forest/5" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-brand-forest/10 bg-white/70 px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Coffee className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-brand-forest">
              {t("coffee.products.emptyTitle")}
            </h3>
            <p className="mt-2 text-sm text-brand-muted">
              {t("coffee.products.emptyDescription")}
            </p>
          </div>
        ) : (
          <div>
            <div
              ref={gridRef}
              className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
            >
              {visibleProducts.map((product, index) => {
                const imageUrl =
                  (Array.isArray(product.images) && product.images[0]) ||
                  "/placeholder.png";
                const salePrice = product.sale_price;
                const isOnSale =
                  salePrice !== null && salePrice < product.price;
                const displayPrice = isOnSale ? salePrice : product.price;
                const productName = product.name || "";

                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-label={`${t("coffee.products.viewDetails")} ${productName}`}
                    onClick={() => setSelectedProduct(product)}
                    style={{ transitionDelay: `${Math.min(index, 7) * 50}ms` }}
                    className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-brand-forest/8 bg-white text-left shadow-[0_8px_24px_rgba(16,44,36,0.05)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(16,44,36,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 ${
                      cardsVisible
                        ? "translate-y-0 opacity-100"
                        : "translate-y-6 opacity-0"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-cream-soft">
                      <img
                        src={imageUrl}
                        alt={productName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/20 via-transparent to-transparent opacity-70" />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {product.is_best_seller && (
                          <span className="rounded-full bg-brand-forest px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-brand-gold-light shadow-sm sm:text-[10px]">
                            {t("coffee.products.favorite")}
                          </span>
                        )}
                        {product.is_new && (
                          <span className="rounded-full bg-brand-gold px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-brand-forest shadow-sm sm:text-[10px]">
                            {t("coffee.products.new")}
                          </span>
                        )}
                        {isOnSale && (
                          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-brand-forest shadow-sm sm:text-[10px]">
                            {t("coffee.products.offer")}
                          </span>
                        )}
                      </div>
                      <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white/95 text-brand-forest opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                      <div>
                        {product.category?.name && (
                          <span className="mb-2 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark sm:text-[10px]">
                            <span className="h-1 w-1 rounded-full bg-brand-gold-dark" />
                            {product.category.name}
                          </span>
                        )}
                        <h3
                          title={productName}
                          className="line-clamp-1 font-serif text-[13px] font-bold leading-snug text-brand-forest transition-colors group-hover:text-brand-forest-soft sm:text-sm"
                        >
                          {productName}
                        </h3>
                        {product.short_description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-brand-muted">
                            {product.short_description}
                          </p>
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 border-t border-brand-forest/8 pt-3">
                        <div className="flex min-w-0 items-baseline gap-2">
                          <span className="truncate text-sm font-bold text-brand-forest sm:text-base">
                            {formatCurrency(displayPrice)}
                          </span>
                          {isOnSale && (
                            <span className="text-xs text-brand-muted/60 line-through">
                              {formatCurrency(product.price)}
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 text-[10px] font-semibold text-brand-muted transition-colors group-hover:text-brand-forest">
                          {t("coffee.products.quickView")}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredProducts.length > visibleProducts.length && (
              <p className="mt-5 text-center text-xs text-brand-muted">
                {t("coffee.products.showing")
                  .replace("{{visible}}", String(visibleProducts.length))
                  .replace("{{total}}", String(filteredProducts.length))}
              </p>
            )}

            <div className="mt-10 flex justify-center">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2.5 rounded-full bg-brand-forest px-7 py-3.5 text-sm font-semibold text-brand-gold shadow-lg shadow-brand-forest/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-xl active:scale-95"
              >
                <span>{t("coffee.products.viewAll")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        )}
      </div>

      <CoffeeProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
