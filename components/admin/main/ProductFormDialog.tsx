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
import {
  useSetHideStock,
  useSetProductRating,
} from "@/hooks/useProductReviews";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useShopData";
import { createClient } from "@/utils/supabase/client";
import { Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MultiImageUpload } from "../ImageUpload";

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
  const setProductRating = useSetProductRating();
  const setHideStock = useSetHideStock();
  const supabase = createClient();

  const [globalFabrics, setGlobalFabrics] = useState<any[]>([]);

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
    is_variable: false,
    hide_stock: false,
    rating: 5,
    specifications: [] as { label: string; value: string }[],
    fabrics: [] as string[],
  });

  useEffect(() => {
    async function fetchFabrics() {
      const { data } = await supabase
        .from("global_fabric_pricing")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (data) setGlobalFabrics(data);
    }
    fetchFabrics();
  }, [supabase]);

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
      is_variable: false,
      hide_stock: false,
      rating: 5,
      specifications: [],
      fabrics: [],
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
        is_variable: (editingProduct as any).is_variable ?? false,
        hide_stock: existingHideStock,
        rating: existingRating,
        specifications: (editingProduct as any).specifications || [],
        fabrics: editingProduct.fabrics
          ? editingProduct.fabrics
              .split(",")
              .map((s: string) => s.trim())
              .filter(Boolean)
          : [],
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
      stock: parseInt(formData.stock),
      sku: formData.sku || `SKU-${Date.now()}`,
      short_description: formData.short_description || null,
      description: formData.description || null,
      images: formData.images,
      is_new: formData.is_new,
      is_best_seller: formData.is_best_seller,
      is_featured: formData.is_featured,
      is_offer: formData.is_offer,
      is_variable: formData.is_variable,
      hide_stock: formData.hide_stock,
      specifications:
        formData.specifications.filter((s) => s.label.trim()).length > 0
          ? formData.specifications.filter((s) => s.label.trim())
          : null,
      fabrics: formData.fabrics.length > 0 ? formData.fabrics.join(",") : null,
    };

    try {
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
        await setProductRating.mutateAsync({
          productId: targetProductId,
          rating: formData.rating,
        });

        await setHideStock.mutateAsync({
          productId: targetProductId,
          hideStock: formData.hide_stock,
        });

        if (formData.fabrics.length > 0) {
          const { data: existingVariants } = await supabase
            .from("product_variants")
            .select("*")
            .eq("product_id", targetProductId);

          for (const fabricName of formData.fabrics) {
            const fabricData = globalFabrics.find(
              (f) => f.fabric_name === fabricName
            );
            if (!fabricData) continue;

            const sleeveSizes = ["Short Sleeve", "Long Sleeve"];
            const physicalSizes = ["M", "L", "XL", "XXL"];

            for (const sleeveSize of sleeveSizes) {
              const variantName = `${fabricName} (${sleeveSize})`;
              const price =
                sleeveSize === "Short Sleeve"
                  ? fabricData.short_sleeve_price
                  : fabricData.long_sleeve_price;

              for (const pSize of physicalSizes) {
                const exists = existingVariants?.find(
                  (v) => v.fabric === variantName && v.size === pSize
                );

                if (exists) {
                  await supabase
                    .from("product_variants")
                    .update({ variant_price: price })
                    .eq("id", exists.id);
                } else {
                  await supabase.from("product_variants").insert({
                    product_id: targetProductId,
                    fabric: variantName,
                    size: pSize,
                    sku: `VAR-${Date.now()}-${Math.floor(
                      Math.random() * 1000
                    )}-${
                      sleeveSize === "Short Sleeve" ? "SS" : "LS"
                    }-${pSize}`,
                    variant_price: price,
                    stock: 999,
                    is_active: true,
                  });
                  await new Promise((r) => setTimeout(r, 50));
                }
              }
            }
          }
        }
      }

      onOpenChange(false);
      resetForm();
    } catch (error) {
      console.error(error);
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
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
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
              </div>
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
                  disabled={createProduct.isPending || updateProduct.isPending}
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
