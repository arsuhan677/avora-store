"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  useHideStockMap,
  useProductRatingsMap,
} from "@/hooks/useProductReviews";
import {
  useCategories,
  useDeleteProduct,
  useProducts,
  LOW_STOCK_THRESHOLD,
  type Product,
} from "@/hooks/useShopData";
import {
  AlertTriangle,
  Boxes,
  CircleDollarSign,
  Package,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CsvProductUpload } from "../CsvProductUpload";
import { ProductFormDialog } from "./ProductFormDialog";
import { ProductsTable } from "./ProductsTable";
import { ProductVariantManager } from "./ProductVariantManager";

export default function AdminProducts() {
  const { data: products = [], isLoading, error } = useProducts();
  const { data: categories = [] } = useCategories();
  const deleteProduct = useDeleteProduct();
  const { data: ratingsMap = {} } = useProductRatingsMap();
  const { data: hideStockMap = {} } = useHideStockMap();

  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [variantManagerProduct, setVariantManagerProduct] =
    useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkDelete, setShowBulkDelete] = useState(false);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()),
  );
  const outOfStockCount = products.filter((product) => product.stock <= 0).length;
  const lowStockCount = products.filter(
    (product) =>
      product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD,
  ).length;
  const saleCount = products.filter(
    (product) => Number(product.sale_price) > 0,
  ).length;
  const inventoryUnits = products.reduce(
    (total, product) => total + Math.max(0, product.stock),
    0,
  );

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteProduct.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const handleBulkDelete = async () => {
    for (const id of selectedIds) {
      await deleteProduct.mutateAsync(id);
    }
    setSelectedIds(new Set());
    setShowBulkDelete(false);
    toast.success(`${selectedIds.size} product(s) deleted`);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const allVisibleSelected =
      filteredProducts.length > 0 &&
      filteredProducts.every((product) => selectedIds.has(product.id));

    if (allVisibleSelected) {
      setSelectedIds((previous) => {
        const next = new Set(previous);
        filteredProducts.forEach((product) => next.delete(product.id));
        return next;
      });
    } else {
      setSelectedIds((previous) => {
        const next = new Set(previous);
        filteredProducts.forEach((product) => next.add(product.id));
        return next;
      });
    }
  };

  if (error) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold text-brand-forest">
          Could not load products
        </h1>
        <p className="mt-2 max-w-md text-sm text-brand-muted">
          {error.message || "Check your database permissions and try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
            Store inventory
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-forest sm:text-3xl">
            Product catalog
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage your products, pricing, and stock from one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CsvProductUpload />
          <Button
            className="h-11 rounded-xl bg-brand-gold px-4 font-semibold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light"
            onClick={() => {
              setEditingProduct(null);
              setIsDialogOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add product
          </Button>
        </div>
      </header>

      <ProductFormDialog
        isOpen={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingProduct(null);
        }}
        editingProduct={editingProduct}
        categories={categories}
        ratingsMap={ratingsMap}
        hideStockMap={hideStockMap}
      />

      <section
        aria-label="Product inventory summary"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      >
        {[
          {
            label: "Total products",
            value: products.length.toLocaleString(),
            note: "In your catalog",
            icon: <Package className="h-5 w-5" />,
            color: "bg-sky-50 text-sky-700",
          },
          {
            label: "Inventory units",
            value: inventoryUnits.toLocaleString(),
            note: "Units currently in stock",
            icon: <Boxes className="h-5 w-5" />,
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Stock alerts",
            value: (lowStockCount + outOfStockCount).toLocaleString(),
            note: `${lowStockCount} low (1-5) · ${outOfStockCount} out of stock`,
            icon: <AlertTriangle className="h-5 w-5" />,
            color: "bg-amber-50 text-amber-700",
          },
          {
            label: "On sale",
            value: saleCount.toLocaleString(),
            note: "Products with a sale price",
            icon: <CircleDollarSign className="h-5 w-5" />,
            color: "bg-violet-50 text-violet-700",
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-brand-forest/[0.08] bg-white p-3 shadow-[0_5px_22px_rgba(16,44,36,0.035)] sm:p-4"
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${metric.color}`}
            >
              {metric.icon}
            </span>
            <p className="mt-3 text-xs font-semibold text-brand-forest/80">
              {metric.label}
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-brand-forest">
              {metric.value}
            </p>
            <p className="mt-1 truncate text-[11px] text-brand-muted">
              {metric.note}
            </p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.045)]">
        <div className="flex flex-col gap-4 border-b border-brand-forest/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-brand-forest">
              All products
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-72">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70" />
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search by name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/45 pl-10 pr-4 text-sm text-brand-forest outline-none transition-all placeholder:text-brand-muted/60 focus:border-brand-gold-dark/50 focus:bg-white focus:ring-4 focus:ring-brand-gold/10"
              />
            </div>
            {selectedIds.size > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowBulkDelete(true)}
                className="h-10 rounded-xl"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete {selectedIds.size} selected
              </Button>
            )}
          </div>
        </div>

        <ProductsTable
          products={filteredProducts}
          isLoading={isLoading}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onEdit={handleEdit}
          onManageVariants={setVariantManagerProduct}
          onDelete={setDeleteId}
        />
      </section>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={showBulkDelete} onOpenChange={setShowBulkDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {selectedIds.size} Product(s)
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} selected
              product(s)? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Variant Manager Modal */}
      <Dialog
        open={!!variantManagerProduct}
        onOpenChange={(open) => !open && setVariantManagerProduct(null)}
      >
        <DialogContent className="max-w-5xl w-full max-h-[90vh] flex flex-col gap-0 p-0 overflow-hidden sm:max-w-5xl">
          {variantManagerProduct && (
            <ProductVariantManager
              productId={variantManagerProduct.id}
              productName={variantManagerProduct.name}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
