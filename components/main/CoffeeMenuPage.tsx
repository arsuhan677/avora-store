"use client";
import { Product, useCategories } from "@/hooks/useShopData";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  CakeSlice,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Croissant,
  CupSoda,
  GlassWater,
  Search,
  Sandwich,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CoffeeProductModal, ModalProduct } from "./products/CoffeeProductModal";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { ShopStoryBanner } from "./home/ShopStoryBanner";

interface MenuProductsResponse {
  products: (Product & { category: Product["category"] | null })[];
  totalCount: number;
  hasMore: boolean;
}

function getMenuCategoryIcon(name: string) {
  const normalizedName = name.toLowerCase();

  if (/tea|chai/.test(normalizedName)) return CupSoda;
  if (/drink|smoothie|juice|mojito|cold/.test(normalizedName)) {
    return GlassWater;
  }
  if (/dessert|cake|sweet/.test(normalizedName)) return CakeSlice;
  if (/snack|pastry|croissant/.test(normalizedName)) {
    return Croissant;
  }
  if (/food|sandwich/.test(normalizedName)) return Sandwich;
  return Coffee;
}

export default function CoffeeMenuPage() {
  const { t, formatCurrency } = useSiteSettings();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<ModalProduct | null>(
    null,
  );
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: "previous" | "next") => {
    const container = categoryScrollRef.current;
    if (!container) return;

    const amount = Math.max(180, Math.round(container.clientWidth * 0.7));
    const directionMultiplier = direction === "next" ? 1 : -1;
    container.scrollBy({
      left: amount * directionMultiplier,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setDebouncedSearchQuery(searchQuery.trim()),
      300,
    );
    return () => window.clearTimeout(timeoutId);
  }, [searchQuery]);

  const menuProductsQuery = useInfiniteQuery({
    queryKey: [
      "menu_products",
      selectedCategoryId,
      debouncedSearchQuery,
      sortBy,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        sortBy,
      });
      if (selectedCategoryId !== "all") {
        params.set("categoryId", selectedCategoryId);
      }
      if (debouncedSearchQuery) {
        params.set("search", debouncedSearchQuery);
      }

      const response = await fetch(`/api/menu-products?${params}`, { signal });
      if (!response.ok) {
        throw new Error(`Menu products request failed (${response.status})`);
      }
      return (await response.json()) as MenuProductsResponse;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
  });

  const products = useMemo(
    () => menuProductsQuery.data?.pages.flatMap((page) => page.products) ?? [],
    [menuProductsQuery.data],
  );
  const totalCount = menuProductsQuery.data?.pages[0]?.totalCount ?? 0;

  return (
    <div className="min-h-screen overflow-x-clip bg-brand-cream pb-10">
      <section className="relative px-4 pb-3 pt-3 sm:px-6 lg:px-8 lg:pb-5 lg:pt-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-forest/[0.06] to-transparent"
        />
        <div className="relative mx-auto max-w-7xl">
          <div className="relative isolate min-h-[230px] overflow-hidden rounded-xl bg-brand-forest shadow-[0_18px_42px_rgba(16,44,36,0.14)] sm:min-h-[240px] lg:min-h-[220px]">
            <div className="absolute inset-0 -z-10">
              <div
                aria-hidden="true"
                className="h-full w-full bg-cover bg-top opacity-100"
                style={{
                  backgroundImage:
                    "url('/images/coffee-menu-hero.jpeg')",
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-brand-forest/85 via-brand-forest/45 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/30 via-transparent to-transparent" />
            </div>

            <div className="relative flex min-h-[230px] items-center px-6 py-6 sm:min-h-[240px] sm:py-7 sm:px-9 md:px-12 lg:min-h-[220px] lg:px-14">
              <div className="max-w-lg">
                <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-light sm:text-xs">
                  {t("coffee.menu.eyebrow")}
                  <span className="h-px w-8 bg-brand-gold" />
                </p>
                <h1 className="max-w-md text-2xl font-semibold leading-[1.05] tracking-tight text-white sm:text-3xl lg:text-4xl">
                  {t("coffee.menu.title")}
                </h1>
                <p className="mt-2 max-w-sm text-xs leading-5 text-white/90 sm:text-sm sm:leading-6">
                  {t("coffee.menu.description")}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <a
                    href="#menu-list"
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-4 py-2 text-xs font-semibold text-brand-forest shadow-md shadow-black/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-forest sm:text-sm"
                  >
                    {t("coffee.menu.explore")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="sticky top-[72px] z-40 border-y border-brand-gold/20 bg-brand-cream/95 shadow-[0_8px_24px_rgba(16,44,36,0.07)] backdrop-blur-xl lg:top-[88px]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCategories("previous")}
              aria-label={t("coffee.menu.scrollCategoriesPrevious")}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-forest/10 bg-white text-brand-forest shadow-sm transition-colors hover:bg-brand-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:flex"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div
              ref={categoryScrollRef}
              aria-label={t("coffee.menu.categoriesLabel")}
              className="flex min-w-0 flex-1 gap-1 overflow-x-auto overscroll-x-contain rounded-2xl border border-brand-forest/[0.06] bg-white/75 p-1.5 shadow-sm no-scrollbar touch-pan-x sm:gap-2 sm:p-2"
              role="group"
            >
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              aria-pressed={selectedCategoryId === "all"}
              className={`flex min-w-max shrink-0 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all sm:min-w-[88px] sm:flex-col sm:gap-1.5 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-xs ${
                selectedCategoryId === "all"
                  ? "bg-brand-forest text-white shadow-md shadow-brand-forest/15"
                  : "text-brand-muted hover:bg-brand-cream hover:text-brand-forest"
              }`}
            >
              <span className={`hidden h-8 w-8 items-center justify-center rounded-full sm:flex ${
                selectedCategoryId === "all"
                  ? "bg-brand-gold text-brand-forest"
                  : "bg-brand-cream text-brand-forest"
              }`}>
                <Coffee className="h-4 w-4" />
              </span>
              {t("coffee.menu.all")}
            </button>

            {!categoriesLoading &&
              categories.map((category) => {
                const isActive = selectedCategoryId === category.id;
                const CategoryIcon = getMenuCategoryIcon(category.name);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(category.id)}
                    aria-pressed={isActive}
                    className={`flex min-w-max shrink-0 items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition-all sm:min-w-[88px] sm:flex-col sm:gap-1.5 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-xs ${
                      isActive
                        ? "bg-brand-forest text-white shadow-md shadow-brand-forest/15"
                        : "text-brand-muted hover:bg-brand-cream hover:text-brand-forest"
                    }`}
                  >
                    <span className={`hidden h-8 w-8 items-center justify-center rounded-full sm:flex ${
                      isActive
                        ? "bg-brand-gold text-brand-forest"
                        : "bg-brand-cream text-brand-forest"
                    }`}>
                      <CategoryIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {category.name}
                  </button>
                );
              })}
              </div>
              <button
                type="button"
                onClick={() => scrollCategories("next")}
                aria-label={t("coffee.menu.scrollCategoriesNext")}
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-forest/10 bg-white text-brand-forest shadow-sm transition-colors hover:bg-brand-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:flex"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
          </div>
        </div>
      </div>

      <section id="menu-list" className="mx-auto max-w-7xl scroll-mt-36 px-4 pt-5 sm:px-6 md:pt-7 lg:px-8">
        <div className="mb-6 rounded-2xl border border-brand-forest/10 bg-white/85 p-3 shadow-[0_8px_24px_rgba(16,44,36,0.045)] backdrop-blur-sm sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-brand-forest sm:text-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-cream text-brand-gold-dark">
                <Coffee className="h-4 w-4" />
              </span>
              {totalCount}{" "}
              {t(totalCount === 1 ? "coffee.products.item" : "coffee.products.items")}
            </p>
            <p
              aria-live="polite"
              className="text-[11px] font-medium text-brand-muted sm:text-xs"
            >
              {menuProductsQuery.isLoading
                ? t("coffee.products.loading")
                : t("coffee.menu.showing")
                    .replace("{{visible}}", String(products.length))
                    .replace("{{total}}", String(totalCount))}
            </p>
          </div>

          <div className="flex gap-2">
            <label className="relative block min-w-0 flex-1 sm:w-64 sm:flex-none">
              <span className="sr-only">{t("coffee.menu.searchPlaceholder")}</span>
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t("coffee.menu.searchPlaceholder")}
                className="h-10 w-full rounded-lg border border-brand-forest/10 bg-white/80 ps-10 pe-3 text-xs text-brand-forest outline-none transition-colors placeholder:text-brand-muted/55 focus:border-brand-gold-dark/60 focus:bg-white"
              />
            </label>

            <label className="relative flex h-10 w-[138px] shrink-0 items-center gap-2 rounded-lg border border-brand-forest/10 bg-white/80 px-3 transition-colors focus-within:border-brand-gold-dark/60 focus-within:bg-white sm:w-[160px]">
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-brand-gold-dark" />
              <span className="sr-only">{t("coffee.menu.sortLabel")}</span>
              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(
                    event.target.value as "default" | "price-asc" | "price-desc",
                  )
                }
                className="w-full cursor-pointer appearance-none bg-transparent text-[11px] font-semibold text-brand-forest outline-none sm:text-xs"
              >
                <option value="default">{t("coffee.menu.featured")}</option>
                <option value="price-asc">{t("coffee.menu.priceLowToHigh")}</option>
                <option value="price-desc">{t("coffee.menu.priceHighToLow")}</option>
              </select>
              <ChevronDown className="pointer-events-none h-3.5 w-3.5 shrink-0 text-brand-muted/70" />
            </label>
          </div>
        </div>
        </div>

        {/* Menu Cards Grid */}
        {menuProductsQuery.isLoading ? (
          <div className="grid grid-cols-2 items-start gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-brand-forest/5 bg-white p-3 shadow-sm"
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
        ) : menuProductsQuery.isError && products.length === 0 ? (
          <div className="rounded-[1.75rem] border border-brand-forest/10 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Coffee className="h-6 w-6" />
            </span>
            <p role="alert" className="mt-4 font-medium text-brand-muted">
              {t("coffee.menu.loadError")}
            </p>
            <button
              type="button"
              onClick={() => void menuProductsQuery.refetch()}
              className="mt-5 rounded-full bg-brand-forest px-5 py-2.5 text-sm font-semibold text-brand-gold-light transition-colors hover:bg-brand-forest-soft"
            >
              {t("common.retry")}
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[1.75rem] border border-brand-forest/10 bg-white px-6 py-16 text-center shadow-sm">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Search className="h-6 w-6" />
            </span>
            <p className="mt-4 font-medium text-brand-muted">
              {t("coffee.menu.noItems")}
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {products.map((product) => {
                const imageUrl =
                  (Array.isArray(product.images) && product.images[0]) ||
                  "/placeholder.png";
                const displayPrice =
                  product.sale_price && product.sale_price < product.price
                    ? product.sale_price
                    : product.price;
                const productName = product.name;

                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-label={`${t("coffee.products.viewDetails")} ${productName}`}
                    onClick={() => setSelectedProduct(product)}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-forest/[0.07] bg-white text-start shadow-[0_8px_26px_rgba(16,44,36,0.055)] transition-all duration-500 hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_48px_rgba(16,44,36,0.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-cream-soft">
                      <img
                        src={imageUrl}
                        alt={productName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-forest/35 via-transparent to-transparent opacity-70" />
                      <div className="absolute start-3 top-3 flex flex-wrap gap-1.5 sm:start-4 sm:top-4">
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
                        {product.is_offer && (
                          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-brand-forest shadow-sm sm:text-[10px]">
                            {t("coffee.products.offer")}
                          </span>
                        )}
                      </div>
                      <span className="absolute bottom-3 end-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white/95 text-brand-forest opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:bottom-4 sm:end-4">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="flex flex-col p-3.5 sm:p-4">
                      <div>
                        {product.category?.name && (
                          <span className="mb-2 inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-brand-gold-dark sm:text-[10px]">
                            <span className="h-1 w-1 rounded-full bg-brand-gold-dark" />
                            {product.category.name}
                          </span>
                        )}
                        <h3
                          title={productName}
                          className="line-clamp-2 font-semibold leading-snug text-brand-forest transition-colors group-hover:text-brand-forest-soft sm:text-base"
                        >
                          {productName}
                        </h3>
                        {product.short_description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-brand-muted">
                            {product.short_description}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-forest/[0.07] pt-2.5">
                        <div className="flex min-w-0 items-baseline gap-2">
                          <span className="truncate text-sm font-bold text-brand-forest sm:text-base">
                            {formatCurrency(displayPrice)}
                          </span>
                          {product.sale_price &&
                            product.sale_price < product.price && (
                              <span className="text-xs text-brand-muted/55 line-through">
                                {formatCurrency(product.price)}
                              </span>
                            )}
                        </div>
                        <span className="shrink-0 rounded-full bg-brand-cream p-2 text-brand-forest transition-colors duration-300 group-hover:bg-brand-gold">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {menuProductsQuery.isError && (
              <p role="alert" className="mt-5 text-center text-sm text-red-700">
                {t("coffee.menu.loadError")}
              </p>
            )}

            {menuProductsQuery.hasNextPage && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => void menuProductsQuery.fetchNextPage()}
                  disabled={menuProductsQuery.isFetchingNextPage}
                  className="group inline-flex items-center gap-3 rounded-full border border-brand-forest/10 bg-white px-7 py-3.5 text-sm font-semibold text-brand-forest shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-gold/60 hover:bg-brand-cream hover:shadow-md disabled:cursor-wait disabled:opacity-60"
                >
                  {menuProductsQuery.isFetchingNextPage
                    ? t("common.loading")
                    : menuProductsQuery.isError
                      ? t("common.retry")
                      : t("coffee.menu.loadMore")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      <div className="pt-18"><ShopStoryBanner /></div>

      <CoffeeProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
