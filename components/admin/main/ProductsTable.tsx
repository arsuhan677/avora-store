"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";
import { LOW_STOCK_THRESHOLD, type Product } from "@/hooks/useShopData";
import { Edit, Layers, MoreHorizontal, Package, Trash2 } from "lucide-react";
import Image from "next/image";

interface ProductsTableProps {
  products: Product[];
  isLoading: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (product: Product) => void;
  onManageVariants: (product: Product) => void;
  onDelete: (id: string) => void;
}

export function ProductsTable({
  products,
  isLoading,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onManageVariants,
  onDelete,
}: ProductsTableProps) {
  const { formatCurrency } = useSiteSettings();
  const allVisibleSelected =
    products.length > 0 &&
    products.every((product) => selectedIds.has(product.id));

  if (isLoading) {
    return (
      <div className="space-y-3 p-5 sm:p-6">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-4 rounded-xl border border-brand-forest/[0.06] p-4"
          >
            <div className="h-12 w-12 rounded-xl bg-brand-cream" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 rounded bg-brand-cream" />
              <div className="h-2.5 w-1/2 rounded bg-brand-cream/80" />
            </div>
            <div className="hidden h-3 w-20 rounded bg-brand-cream sm:block" />
            <div className="h-3 w-16 rounded bg-brand-cream" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
          <Package className="h-6 w-6" />
        </span>
        <h3 className="font-semibold text-brand-forest">No products found</h3>
        <p className="mt-1 max-w-sm text-sm text-brand-muted">
          Try another search, or add a product to start building your catalog.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead className="bg-brand-cream/55">
          <tr>
            <th className="w-12 px-4 py-3.5 text-left">
              <input
                type="checkbox"
                aria-label="Select all visible products"
                className="h-4 w-4 cursor-pointer rounded border-brand-forest/25 accent-brand-forest"
                checked={allVisibleSelected}
                onChange={onToggleSelectAll}
              />
            </th>
            <th className="px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              Product
            </th>
            <th className="px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              SKU
            </th>
            <th className="px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              Price
            </th>
            <th className="px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              Inventory
            </th>
            <th className="px-4 py-3.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              Category
            </th>
            <th className="w-16 px-4 py-3.5 text-right text-[10px] font-bold uppercase tracking-[0.14em] text-brand-muted">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-forest/[0.06]">
          {products.map((product) => {
            const stock = Number(product.stock) || 0;
            const isOutOfStock = stock <= 0;
            const isLowStock = stock > 0 && stock <= LOW_STOCK_THRESHOLD;
            const isCriticalStock = stock > 0 && stock <= 2;
            const hasSalePrice =
              product.sale_price != null &&
              Number(product.sale_price) > 0 &&
              Number(product.sale_price) < Number(product.price);

            return (
              <tr
                key={product.id}
                className={`transition-colors hover:bg-brand-cream/35 ${
                  selectedIds.has(product.id) ? "bg-brand-gold/10" : ""
                }`}
              >
                <td className="px-4 py-4">
                  <input
                    type="checkbox"
                    aria-label={`Select ${product.name}`}
                    className="h-4 w-4 cursor-pointer rounded border-brand-forest/25 accent-brand-forest"
                    checked={selectedIds.has(product.id)}
                    onChange={() => onToggleSelect(product.id)}
                  />
                </td>
                <td className="px-4 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-brand-forest/[0.07] bg-brand-cream">
                      <Image
                        src={product.images?.[0] || "/placeholder.svg"}
                        alt={product.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="max-w-[260px] truncate text-sm font-semibold text-brand-forest">
                        {product.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {product.is_featured && (
                          <span className="rounded-full bg-brand-gold/20 px-2 py-0.5 text-[9px] font-bold text-brand-forest">
                            Featured
                          </span>
                        )}
                        {product.is_new && (
                          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[9px] font-bold text-sky-700">
                            New
                          </span>
                        )}
                        {product.short_description && (
                          <span className="max-w-[240px] truncate text-[10px] text-brand-muted">
                            {product.short_description}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-brand-muted">
                  {product.sku}
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  {hasSalePrice ? (
                    <div className="flex flex-col items-start gap-0.5">
                      <span className="text-sm font-semibold text-brand-forest">
                        {formatCurrency(Number(product.sale_price))}
                      </span>
                      <span className="text-[11px] text-brand-muted line-through">
                        {formatCurrency(Number(product.price))}
                      </span>
                    </div>
                  ) : (
                    <span className="text-sm font-semibold text-brand-forest">
                      {formatCurrency(Number(product.price))}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <div className="flex flex-col items-start gap-1.5">
                    <span className="text-sm font-semibold text-brand-forest">
                      {stock.toLocaleString()} units
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                        isOutOfStock || isCriticalStock
                          ? "bg-rose-50 text-rose-700"
                          : isLowStock
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {isOutOfStock
                        ? "Out of stock"
                        : isCriticalStock
                          ? `Very low - only ${stock} left`
                          : isLowStock
                            ? `Low stock - only ${stock} left`
                            : "In stock"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex max-w-[150px] truncate rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-forest">
                    {product.category?.name || "Uncategorized"}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${product.name}`}
                        className="h-9 w-9 rounded-lg text-brand-muted hover:bg-brand-cream hover:text-brand-forest"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(product)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit product
                      </DropdownMenuItem>
                      {product.is_variable && (
                        <DropdownMenuItem
                          onClick={() => onManageVariants(product)}
                        >
                          <Layers className="mr-2 h-4 w-4" />
                          Manage variants
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => onDelete(product.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete product
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
