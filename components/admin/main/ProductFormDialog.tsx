"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import {
  useSetHideStock,
  useSetProductRating,
} from "@/hooks/useProductReviews";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useShopData";
import { useProductVariants } from "@/hooks/useVariants";
import { createClient } from "@/utils/supabase/client";
import { Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { MultiImageUpload } from "../ImageUpload";

type ProductVariantDraft = {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: string;
  is_active: boolean;
};

const SIZE_OPTIONS = ["One size", "XS", "S", "M", "L", "XL", "XXL", "3XL", "38", "40", "42", "44", "46"];
const COLOR_OPTIONS = [
  { name: "Black", hex: "#171717" },
  { name: "White", hex: "#ffffff" },
  { name: "Red", hex: "#ef4444" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Green", hex: "#22c55e" },
  { name: "Yellow", hex: "#eab308" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Orange", hex: "#f97316" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Brown", hex: "#78350f" },
  { name: "Grey", hex: "#64748b" },
  { name: "Navy", hex: "#1e3a8a" },
];

const HOMEPAGE_PRODUCT_FLAGS = [
  {
    key: "is_new",
    label: "New Arrivals",
    description: "Show in the New Arrivals grid",
  },
  {
    key: "is_best_seller",
    label: "Best Sellers",
    description: "Show in the Best Sellers grid",
  },
] as const;

const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

interface ProductFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: any;
  categories: any[];
  ratingsMap: Record<string, any>;
  hideStockMap: Record<string, any>;
}

export function ProductFormDialog({
  isOpen,
  onOpenChange,
  editingProduct,
  categories,
  ratingsMap,
  hideStockMap,
}: ProductFormDialogProps) {
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const queryClient = useQueryClient();
  const setProductRating = useSetProductRating();
  const setHideStock = useSetHideStock();
  const supabase = createClient();
  const variantsQuery = useProductVariants(editingProduct?.id || "");
  const savedVariantDrafts = useMemo(
    () =>
      editingProduct
        ? (variantsQuery.data || [])
            .filter((variant) => !variant.fabric)
            .map((variant) => ({
              id: variant.id,
              size: variant.size || "",
              color: variant.color || "",
              sku: variant.sku,
              stock: variant.stock.toString(),
              is_active: variant.is_active ?? true,
            }))
        : [],
    [editingProduct, variantsQuery.data],
  );
  const [variantDrafts, setVariantDrafts] =
    useState<ProductVariantDraft[] | null>(null);
  const [bulkSizes, setBulkSizes] = useState<string[]>([]);
  const [bulkColors, setBulkColors] = useState<string[]>([]);
  const [bulkStock, setBulkStock] = useState("10");
  const variants = variantDrafts ?? savedVariantDrafts;
  const hasLegacyFabricOptions = Boolean(
    variantsQuery.data?.some((variant) => variant.fabric),
  );

  const updateVariants = (
    update: (current: ProductVariantDraft[]) => ProductVariantDraft[],
  ) => {
    setVariantDrafts((current) => update(current ?? savedVariantDrafts));
  };
  const updateVariant = (
    index: number,
    changes: Partial<Omit<ProductVariantDraft, "id">>,
  ) => {
    updateVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, ...changes } : variant,
      ),
    );
  };

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    price: "",
    sale_price: "",
    category_id: "",
    stock: "0",
    sku: "",
    short_description: "",
    description: "",
    images: [] as string[],
    is_new: false,
    is_best_seller: false,
    is_featured: false,
    is_offer: false,
    is_active: true,
    hide_stock: false,
    rating: 5,
    specifications: [] as { label: string; value: string }[],
  });

  const resetForm = () => {
    setFormData({
      name: "",
      slug: "",
      price: "",
      sale_price: "",
      category_id: "",
      stock: "0",
      sku: "",
      short_description: "",
      description: "",
      images: [],
      is_new: false,
      is_best_seller: false,
      is_featured: false,
      is_offer: false,
      is_active: true,
      hide_stock: false,
      rating: 5,
      specifications: [],
    });
  };

  useEffect(() => {
    if (editingProduct && isOpen) {
      const existingRating =
        ratingsMap[editingProduct.id] != null
          ? Number(ratingsMap[editingProduct.id])
          : 5;
      const existingHideStock =
        hideStockMap[editingProduct.id] ??
        (editingProduct as any).hide_stock ??
        false;

      setFormData({
        name: editingProduct.name,
        slug: editingProduct.slug,
        price: editingProduct.price.toString(),
        sale_price: editingProduct.sale_price?.toString() || "",
        category_id: editingProduct.category_id || "",
        stock: editingProduct.stock.toString(),
        sku: editingProduct.sku,
        short_description: editingProduct.short_description || "",
        description: editingProduct.description || "",
        images: editingProduct.images || [],
        is_new: editingProduct.is_new || false,
        is_best_seller: editingProduct.is_best_seller || false,
        is_featured: editingProduct.is_featured || false,
        is_offer: (editingProduct as any).is_offer || false,
        is_active: (editingProduct as any).is_active ?? true,
        hide_stock: existingHideStock,
        rating: existingRating,
        specifications: (editingProduct as any).specifications || [],
      });
    } else if (!editingProduct && isOpen) {
      resetForm();
    }
  }, [editingProduct, isOpen, ratingsMap, hideStockMap]);

  useEffect(() => {
    if (!editingProduct && formData.name) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(prev.name) }));
    }
  }, [formData.name, editingProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let saveStage = "product";

    if (formData.images.length === 0) {
      toast.error("Please add at least one image");
      return;
    }

    const productData = {
      name: formData.name,
      slug: formData.slug,
      price: parseFloat(formData.price),
      sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
      category_id: formData.category_id || null,
      stock: variants.length
        ? variants.reduce(
            (total, variant) =>
              total +
              (variant.is_active ? parseInt(variant.stock, 10) || 0 : 0),
            0,
          )
        : parseInt(formData.stock, 10),
      sku: formData.sku || `SKU-${Date.now()}`,
      short_description: formData.short_description || null,
      description: formData.description || null,
      images: formData.images,
      is_new: formData.is_new,
      is_best_seller: formData.is_best_seller,
      is_featured: formData.is_featured,
      is_offer: formData.is_offer,
      is_variable: variants.length > 0,
      fabrics: null,
      hide_stock: formData.hide_stock,
      specifications:
        formData.specifications.filter((s) => s.label.trim()).length > 0
          ? formData.specifications.filter((s) => s.label.trim())
          : null,
    };

    try {
      if (variantsQuery.isError) {
        toast.error(`Could not load product options: ${variantsQuery.error.message}`);
        return;
      }

      const optionKeys = new Set<string>();
      for (const variant of variants) {
        if (!variant.size.trim() && !variant.color.trim()) {
          toast.error("Each option needs a size or color.");
          return;
        }

        const key = `${variant.size.trim().toLowerCase()}|${variant.color.trim().toLowerCase()}`;
        if (optionKeys.has(key)) {
          toast.error("Remove duplicate size and color options.");
          return;
        }
        optionKeys.add(key);
      }

      let targetProductId = editingProduct?.id;

      if (editingProduct) {
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          ...productData,
        });
      } else {
        const newProd = await createProduct.mutateAsync(productData as any);
        if (newProd?.id) targetProductId = newProd.id;
      }

      if (targetProductId) {
        saveStage = "product rating";
        await setProductRating.mutateAsync({
          productId: targetProductId,
          rating: formData.rating,
        });

        saveStage = "stock visibility";
        await setHideStock.mutateAsync({
          productId: targetProductId,
          hideStock: formData.hide_stock,
        });

        const existingVariants = variantsQuery.data || [];
        const retainedIds = new Set(
          variants.flatMap((variant) => (variant.id ? [variant.id] : [])),
        );
        const removedIds = existingVariants
          .filter((variant) => !retainedIds.has(variant.id))
          .map((variant) => variant.id);

        if (variants.length > 0) {
          saveStage = "product options";
          const variantRows = variants.map((variant, index) => ({
            product_id: targetProductId,
            size: variant.size.trim() || null,
            color: variant.color.trim() || null,
            fabric: null,
            sku:
              variant.sku.trim() ||
              `VAR-${targetProductId.slice(0, 8)}-${Date.now()}-${index + 1}`,
            variant_price: null,
            variant_sale_price: null,
            price_adjustment: 0,
            stock: parseInt(variant.stock, 10) || 0,
            is_active: variant.is_active,
          }));
          const existingVariantRows = variantRows.flatMap((row, index) =>
            variants[index].id ? [{ ...row, id: variants[index].id }] : [],
          );
          const newVariantRows = variantRows.filter(
            (_, index) => !variants[index].id,
          );

          if (existingVariantRows.length > 0) {
            const { error } = await supabase
              .from("product_variants")
              .upsert(existingVariantRows, { onConflict: "id" });
            if (error) throw error;
          }

          if (newVariantRows.length > 0) {
            const { error } = await supabase
              .from("product_variants")
              .insert(newVariantRows);
            if (error) throw error;
          }
        }

        if (removedIds.length > 0) {
          saveStage = "removed product options";
          const { error } = await supabase
            .from("product_variants")
            .delete()
            .in("id", removedIds);
          if (error) throw error;
        }

        await queryClient.invalidateQueries({
          queryKey: ["product_variants", targetProductId],
        });
      }

      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error(error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error &&
              typeof error.message === "string"
            ? error.message
            : "Unknown error";
      toast.error(
        `Could not save ${saveStage}: ${errorMessage}`,
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] w-[calc(100%-1rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl border border-brand-forest/10 bg-white p-0 shadow-2xl sm:max-w-4xl"
      >
        <DialogTitle className="sr-only">
          {editingProduct ? "Edit product" : "Add a product"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Product details, pricing, images, and specifications.
        </DialogDescription>
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close product form"
            className="absolute right-3 top-3 z-10 h-9 w-9 rounded-lg text-brand-muted hover:bg-brand-cream hover:text-brand-forest"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogClose>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-14 sm:px-7 sm:pb-6 sm:pt-14">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-4">
                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-4">
                    <h2 className="text-sm font-semibold text-brand-forest">
                      Product details
                    </h2>
                    <p className="mt-1 text-xs text-brand-muted">
                      Name and descriptions shown in your store.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="input-shop h-10"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Slug *
                      </label>
                      <input
                        type="text"
                        value={formData.slug}
                        onChange={(e) =>
                          setFormData({ ...formData, slug: e.target.value })
                        }
                        className="input-shop h-10"
                        required
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Short description
                      </label>
                      <input
                        type="text"
                        value={formData.short_description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            short_description: e.target.value,
                          })
                        }
                        className="input-shop h-10"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        className="input-shop min-h-28 resize-y"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-4">
                    <h2 className="text-sm font-semibold text-brand-forest">
                      Pricing & inventory
                    </h2>
                    <p className="mt-1 text-xs text-brand-muted">
                      Set your selling price and available stock.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Price *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        className="input-shop h-10"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Sale price
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.sale_price}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            sale_price: e.target.value,
                          })
                        }
                        className="input-shop h-10"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Category *
                      </label>
                      <Select
                        value={formData.category_id}
                        onValueChange={(value) =>
                          setFormData({ ...formData, category_id: value })
                        }
                      >
                        <SelectTrigger className="h-10 rounded-xl">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-brand-forest">
                        Stock *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={formData.stock}
                        onChange={(e) =>
                          setFormData({ ...formData, stock: e.target.value })
                        }
                        className="input-shop h-10"
                        required
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-semibold text-brand-forest">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={formData.sku}
                        onChange={(e) =>
                          setFormData({ ...formData, sku: e.target.value })
                        }
                        className="input-shop h-10"
                      />
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-brand-forest">
                        Specifications
                      </h2>
                      <p className="mt-1 text-xs text-brand-muted">
                        Optional details such as material or size.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          specifications: [
                            ...formData.specifications,
                            { label: "", value: "" },
                          ],
                        })
                      }
                      className="shrink-0 rounded-lg"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add spec
                    </Button>
                  </div>
                  {formData.specifications.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-brand-forest/15 bg-brand-cream/40 px-3 py-4 text-center text-xs text-brand-muted">
                      No specifications added.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {formData.specifications.map((spec, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 rounded-xl bg-brand-cream/40 p-2"
                        >
                          <input
                            type="text"
                            placeholder="Label (e.g. Material)"
                            value={spec.label}
                            onChange={(e) => {
                              const updated = [...formData.specifications];
                              updated[index] = {
                                ...updated[index],
                                label: e.target.value,
                              };
                              setFormData({
                                ...formData,
                                specifications: updated,
                              });
                            }}
                            className="input-shop h-9 min-w-0 flex-1"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. Cotton)"
                            value={spec.value}
                            onChange={(e) => {
                              const updated = [...formData.specifications];
                              updated[index] = {
                                ...updated[index],
                                value: e.target.value,
                              };
                              setFormData({
                                ...formData,
                                specifications: updated,
                              });
                            }}
                            className="input-shop h-9 min-w-0 flex-1"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove specification ${index + 1}`}
                            onClick={() => {
                              const updated = formData.specifications.filter(
                                (_, i) => i !== index,
                              );
                              setFormData({
                                ...formData,
                                specifications: updated,
                              });
                            }}
                            className="h-9 w-9 shrink-0 text-brand-muted hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <div className="space-y-4">
                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-brand-forest">
                        Product images *
                      </h2>
                      <p className="mt-1 text-xs text-brand-muted">
                        Add up to 5 clear product photos.
                      </p>
                    </div>
                    <span className="rounded-full bg-brand-cream px-2.5 py-1 text-[10px] font-semibold text-brand-muted">
                      {formData.images.length}/5
                    </span>
                  </div>
                  <MultiImageUpload
                    values={formData.images}
                    onChange={(urls) =>
                      setFormData({ ...formData, images: urls })
                    }
                    folder="products"
                    maxImages={5}
                  />
                </section>

                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Star className="h-4 w-4 fill-brand-gold text-brand-gold" />
                    <h2 className="text-sm font-semibold text-brand-forest">
                      Product card rating
                    </h2>
                  </div>
                  <p className="mb-3 text-xs text-brand-muted">
                    Choose the rating shown on the product card.
                  </p>
                  <select
                    value={formData.rating}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rating: Number(e.target.value),
                      })
                    }
                    className="input-shop h-10 cursor-pointer font-semibold"
                  >
                    <option value={5}>5.0 stars (Default)</option>
                    <option value={4.5}>4.5 stars</option>
                    <option value={4}>4.0 stars</option>
                    <option value={3.5}>3.5 stars</option>
                    <option value={3}>3.0 stars</option>
                  </select>
                </section>

                <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5">
                  <div className="mb-3">
                    <h2 className="text-sm font-semibold text-brand-forest">
                      Homepage sections
                    </h2>
                    <p className="mt-1 text-xs text-brand-muted">
                      Choose which product grids should include this product.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {HOMEPAGE_PRODUCT_FLAGS.map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-brand-forest/10 px-3 py-2.5"
                      >
                        <span>
                          <span className="block text-xs font-semibold text-brand-forest">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-brand-muted">
                            {item.description}
                          </span>
                        </span>
                        <input
                          type="checkbox"
                          checked={formData[item.key]}
                          onChange={(event) =>
                            setFormData({
                              ...formData,
                              [item.key]: event.target.checked,
                            })
                          }
                          className="h-4 w-4 shrink-0 accent-brand-forest"
                          aria-label={item.label}
                        />
                      </label>
                    ))}
                  </div>
                </section>
              </div>

              <section className="rounded-2xl border border-brand-forest/10 bg-white p-4 sm:p-5 lg:col-span-2">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-brand-forest">
                        Sizes &amp; colors
                      </h2>
                      <p className="mt-1 text-xs text-brand-muted">
                        Add size/color combinations here. They all use the main product price.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="shrink-0 rounded-lg"
                      disabled={variantsQuery.isLoading || variantsQuery.isError}
                      onClick={() =>
                        updateVariants((current) => [
                          ...current,
                          {
                            size: "",
                            color: "",
                            sku: "",
                            stock: formData.stock || "0",
                            is_active: true,
                          },
                        ])
                      }
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      Add combination
                    </Button>
                  </div>

                  <datalist id="product-size-options">
                    {SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size} />
                    ))}
                  </datalist>

                  {/* Quick Bulk Generator */}
                  <div className="mb-4 rounded-xl border border-brand-forest/15 bg-brand-cream/30 p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-brand-forest">
                        Quick Generate (Select multiple sizes &amp; colors)
                      </p>
                      {(bulkSizes.length > 0 || bulkColors.length > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            setBulkSizes([]);
                            setBulkColors([]);
                          }}
                          className="text-[11px] font-medium text-brand-muted hover:text-brand-forest"
                        >
                          Clear selection
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <span className="mb-1 block text-[11px] font-medium text-brand-muted">
                          Sizes:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {SIZE_OPTIONS.map((size) => {
                            const selected = bulkSizes.includes(size);
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() =>
                                  setBulkSizes((prev) =>
                                    selected
                                      ? prev.filter((s) => s !== size)
                                      : [...prev, size]
                                  )
                                }
                                className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                                  selected
                                    ? "border-brand-forest bg-brand-forest text-white"
                                    : "border-brand-forest/20 bg-white text-brand-forest hover:border-brand-forest/50"
                                }`}
                              >
                                {size}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="mb-1 block text-[11px] font-medium text-brand-muted">
                          Colors:
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {COLOR_OPTIONS.map((color) => {
                            const selected = bulkColors.includes(color.name);
                            return (
                              <button
                                key={color.name}
                                type="button"
                                title={color.name}
                                onClick={() =>
                                  setBulkColors((prev) =>
                                    selected
                                      ? prev.filter((c) => c !== color.name)
                                      : [...prev, color.name]
                                  )
                                }
                                className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-all ${
                                  selected
                                    ? "border-brand-forest bg-brand-forest text-white"
                                    : "border-brand-forest/20 bg-white text-brand-forest hover:border-brand-forest/50"
                                }`}
                              >
                                <span
                                  className="h-3 w-3 rounded-full border border-black/15"
                                  style={{ backgroundColor: color.hex }}
                                />
                                {color.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <label className="flex items-center gap-1.5 text-[11px] font-medium text-brand-forest">
                          Default Stock:
                          <input
                            type="number"
                            min={0}
                            value={bulkStock}
                            onChange={(e) => setBulkStock(e.target.value)}
                            className="h-8 w-20 rounded-lg border border-brand-forest/20 bg-white px-2 text-xs text-brand-forest"
                          />
                        </label>
                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            (bulkSizes.length === 0 && bulkColors.length === 0) ||
                            variantsQuery.isLoading ||
                            variantsQuery.isError
                          }
                          onClick={() => {
                            const sizesToUse = bulkSizes.length > 0 ? bulkSizes : [""];
                            const colorsToUse = bulkColors.length > 0 ? bulkColors : [""];
                            updateVariants((current) => {
                              const existingKeys = new Set(
                                current.map(
                                  (v) =>
                                    `${v.size.trim().toLowerCase()}|${v.color.trim().toLowerCase()}`
                                )
                              );
                              const next = [...current];
                              for (const s of sizesToUse) {
                                for (const c of colorsToUse) {
                                  const key = `${s.toLowerCase()}|${c.toLowerCase()}`;
                                  if (!existingKeys.has(key)) {
                                    existingKeys.add(key);
                                    next.push({
                                      size: s,
                                      color: c,
                                      sku: "",
                                      stock: bulkStock || formData.stock || "10",
                                      is_active: true,
                                    });
                                  }
                                }
                              }
                              return next;
                            });
                            setBulkSizes([]);
                            setBulkColors([]);
                          }}
                          className="h-8 rounded-lg bg-brand-forest px-3 text-xs font-semibold text-white hover:bg-brand-forest-soft"
                        >
                          Generate ({Math.max(bulkSizes.length, 1) * Math.max(bulkColors.length, 1)})
                        </Button>
                      </div>
                    </div>
                  </div>
                  <datalist id="product-color-options">
                    {COLOR_OPTIONS.map((color) => (
                      <option key={color.name} value={color.name} />
                    ))}
                  </datalist>

                  {variantsQuery.isLoading ? (
                    <p className="rounded-xl border border-dashed border-brand-forest/15 bg-brand-cream/40 px-3 py-4 text-center text-xs text-brand-muted">
                      Loading saved options...
                    </p>
                  ) : variantsQuery.isError ? (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-4 text-xs text-red-700">
                      Could not load saved size/color options. Close and reopen the product editor to retry.
                    </p>
                  ) : variants.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-brand-forest/15 bg-brand-cream/40 px-3 py-4 text-center text-xs text-brand-muted">
                      No size/color combinations yet. Add one if customers should choose a size or color.
                    </p>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {variants.map((variant, index) => (
                        <div
                          key={variant.id || `new-option-${index}`}
                          className="space-y-3 rounded-xl border border-brand-forest/10 bg-brand-cream/25 p-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-brand-forest">
                              {[
                                variant.size.trim(),
                                variant.color.trim(),
                              ]
                                .filter(Boolean)
                                .join(" / ") || "New size/color combination"}
                            </p>
                            <div className="flex items-center gap-2">
                              <label className="flex items-center gap-1.5 text-[11px] font-medium text-brand-muted">
                                <input
                                  type="checkbox"
                                  checked={variant.is_active}
                                  onChange={(event) =>
                                    updateVariant(index, {
                                      is_active: event.target.checked,
                                    })
                                  }
                                  className="h-3.5 w-3.5 accent-brand-forest"
                                />
                                Available
                              </label>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Remove ${variant.size || variant.color || "size/color combination"}`}
                                className="h-8 w-8 text-brand-muted hover:text-destructive"
                                onClick={() =>
                                  updateVariants((current) =>
                                    current.filter(
                                      (_, variantIndex) => variantIndex !== index,
                                    ),
                                  )
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-brand-forest">
                                Size (optional)
                              </label>
                              <input
                                list="product-size-options"
                                value={variant.size}
                                onChange={(event) =>
                                  updateVariant(index, {
                                    size: event.target.value,
                                  })
                                }
                                placeholder="e.g. One size, 1kg, M"
                                className="input-shop h-10"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-brand-forest">
                                Color (optional)
                              </label>
                              <input
                                list="product-color-options"
                                value={variant.color}
                                onChange={(event) =>
                                  updateVariant(index, {
                                    color: event.target.value,
                                  })
                                }
                                placeholder="Choose a color or type one"
                                className="input-shop h-10"
                              />
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {COLOR_OPTIONS.map((color) => (
                                  <button
                                    key={color.name}
                                    type="button"
                                    aria-label={`Select ${color.name}`}
                                    aria-pressed={
                                      variant.color.toLowerCase() ===
                                      color.name.toLowerCase()
                                    }
                                    title={color.name}
                                    onClick={() =>
                                      updateVariant(index, { color: color.name })
                                    }
                                    className={`h-6 w-6 rounded-full border shadow-sm ${
                                      variant.color.toLowerCase() ===
                                      color.name.toLowerCase()
                                        ? "border-brand-forest ring-2 ring-brand-gold ring-offset-1"
                                        : "border-brand-forest/20"
                                    }`}
                                    style={{ backgroundColor: color.hex }}
                                  />
                                ))}
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-brand-forest">
                                Stock *
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                value={variant.stock}
                                onChange={(event) =>
                                  updateVariant(index, {
                                    stock: event.target.value,
                                  })
                                }
                                className="input-shop h-10"
                                required
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-brand-forest">
                                SKU (optional)
                              </label>
                              <input
                                type="text"
                                value={variant.sku}
                                onChange={(event) =>
                                  updateVariant(index, { sku: event.target.value })
                                }
                                placeholder="Generated if empty"
                                className="input-shop h-10"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {hasLegacyFabricOptions && !variantsQuery.isLoading && (
                    <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      Old fabric/sleeve options are no longer used and will be removed when you save. Add regular size or color options above if needed.
                    </p>
                  )}
                  <p className="mt-3 text-[11px] leading-relaxed text-brand-muted">
                    Each card is one size/color combination. Existing combinations load here for editing; there is no 27-option limit. Remove combinations you do not need. Product likes are available to customers automatically.
                  </p>
              </section>
            </div>
          </div>

          <footer className="shrink-0 border-t border-brand-forest/10 bg-white px-4 py-3 sm:px-7 sm:py-4">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-brand-muted">
                Fields marked * are required.
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="h-10 rounded-xl px-5"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createProduct.isPending ||
                    updateProduct.isPending ||
                    variantsQuery.isLoading ||
                    variantsQuery.isError
                  }
                  className="h-10 rounded-xl bg-brand-gold px-5 font-semibold text-brand-forest shadow-sm hover:bg-brand-gold-light"
                >
                  {(createProduct.isPending || updateProduct.isPending) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {editingProduct ? "Save changes" : "Create product"}
                </Button>
              </div>
            </div>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
