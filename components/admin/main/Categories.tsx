"use client";
import { ImageUpload } from "@/components/admin/ImageUpload";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Category,
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/hooks/useShopData";
import { useStoreSettings, useUpdateStoreSettings } from "@/hooks/useStoreSettings";
import {
  Boxes,
  Edit,
  Eye,
  EyeOff,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";

const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

export default function AdminCategories() {
  const { data: categories = [], isLoading, error } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const { data: storeSettings, isLoading: isLoadingStoreSettings } =
    useStoreSettings();
  const updateStoreSettings = useUpdateStoreSettings();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "in-header" | "hidden"
  >("all");

  const isShownInHeader = (slug: string) => {
    if (!storeSettings?.header_categories) return false;
    return storeSettings.header_categories
      .split(",")
      .map((s) => s.trim())
      .includes(slug);
  };

  const handleToggleHeaderShow = async (slug: string) => {
    if (!storeSettings || updateStoreSettings.isPending) return;
    const currentList = storeSettings.header_categories
      ? storeSettings.header_categories.split(",").map((s) => s.trim()).filter(Boolean)
      : [];
    
    let newList;
    if (currentList.includes(slug)) {
      newList = currentList.filter((s) => s !== slug);
    } else {
      newList = [...currentList, slug];
    }

    await updateStoreSettings.mutateAsync({
      header_categories: newList.join(","),
    });
  };

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    image: "",
  });

  const headerCategoryCount = categories.filter((category) =>
    isShownInHeader(category.slug),
  ).length;
  const hiddenCategoryCount = categories.length - headerCategoryCount;
  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const shownInHeader = isShownInHeader(category.slug);
    const matchesFilter =
      categoryFilter === "all" ||
      (categoryFilter === "in-header" && shownInHeader) ||
      (categoryFilter === "hidden" && !shownInHeader);
    return matchesSearch && matchesFilter;
  });

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      image: category.image,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteCategory.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingCategory) {
        await updateCategory.mutateAsync({
          id: editingCategory.id,
          ...formData,
        });
      } else {
        await createCategory.mutateAsync(formData);
      }
      setIsDialogOpen(false);
      setEditingCategory(null);
      resetForm();
    } catch {
      // Mutation error callbacks show the error toast.
    }
  };

  const resetForm = () => {
    setFormData({ name: "", slug: "", image: "" });
  };

  const openCreateDialog = () => {
    setEditingCategory(null);
    resetForm();
    setIsDialogOpen(true);
  };

  if (error) {
    return (
      <div className="mx-auto flex min-h-[360px] max-w-2xl flex-col items-center justify-center rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Boxes className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold text-brand-forest">
          Could not load categories
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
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
            Catalog management
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-forest sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Organize products and control which categories appear in your store
            navigation.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <div className="flex flex-wrap gap-2">
            <Button
              className="h-11 rounded-xl bg-brand-gold px-4 font-semibold text-brand-forest shadow-sm transition-colors hover:bg-brand-gold-light"
              onClick={openCreateDialog}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add category
            </Button>
          </div>
          <DialogContent className="max-w-md rounded-2xl border-brand-forest/10 p-5 sm:p-6">
            <DialogHeader className="pr-8">
              <DialogTitle>
                {editingCategory ? "Edit category" : "Add a category"}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Create a category or update its name, slug, and image.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="mt-2 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-brand-forest">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      name,
                      slug: editingCategory ? prev.slug : generateSlug(name),
                    }));
                  }}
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
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-brand-forest">
                  Image *
                </label>
                <ImageUpload
                  value={formData.image}
                  onChange={(url) => setFormData({ ...formData, image: url })}
                  folder="categories"
                />
              </div>
              <div className="flex flex-col-reverse gap-2 border-t border-brand-forest/10 pt-4 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  className="h-10 rounded-xl px-5"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-10 rounded-xl bg-brand-gold px-5 font-semibold text-brand-forest shadow-sm hover:bg-brand-gold-light"
                  disabled={
                    createCategory.isPending || updateCategory.isPending
                  }
                >
                  {editingCategory ? "Save changes" : "Create category"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <section
        aria-label="Category overview"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
      >
        {[
          {
            label: "Total categories",
            value: categories.length,
            note: "In your catalog",
            icon: <Boxes className="h-4 w-4" />,
            color: "bg-sky-50 text-sky-700",
          },
          {
            label: "In store navigation",
            value: headerCategoryCount,
            note: "Shown in the site header",
            icon: <Eye className="h-4 w-4" />,
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Hidden from navigation",
            value: hiddenCategoryCount,
            note: "Still available to manage",
            icon: <EyeOff className="h-4 w-4" />,
            color: "bg-amber-50 text-amber-700",
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-brand-forest/[0.08] bg-white p-3 shadow-[0_5px_22px_rgba(16,44,36,0.035)] sm:p-4"
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${metric.color}`}
            >
              {metric.icon}
            </span>
            <p className="mt-2 text-xs font-semibold text-brand-forest/80">
              {metric.label}
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-brand-forest">
              {metric.value.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-brand-muted">{metric.note}</p>
          </div>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.045)]">
        <div className="flex flex-col gap-4 border-b border-brand-forest/[0.07] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-brand-forest">
              Category library
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Showing {filteredCategories.length} of {categories.length}{" "}
              categories
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-64">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70" />
              <input
                type="search"
                aria-label="Search categories"
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/45 pl-10 pr-4 text-sm text-brand-forest outline-none transition-all placeholder:text-brand-muted/60 focus:border-brand-gold-dark/50 focus:bg-white focus:ring-4 focus:ring-brand-gold/10"
              />
            </div>
            <div
              aria-label="Filter categories"
              className="flex flex-wrap gap-1 rounded-xl bg-brand-cream/70 p-1"
            >
              {[
                { value: "all", label: "All" },
                { value: "in-header", label: "In header" },
                { value: "hidden", label: "Hidden" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={categoryFilter === filter.value}
                  onClick={() =>
                    setCategoryFilter(
                      filter.value as "all" | "in-header" | "hidden",
                    )
                  }
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    categoryFilter === filter.value
                      ? "bg-brand-forest text-white shadow-sm"
                      : "text-brand-muted hover:text-brand-forest"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-brand-forest/[0.07]"
              >
                <div className="aspect-[16/7] animate-pulse bg-brand-cream" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-brand-cream" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-brand-cream/80" />
                  <div className="h-9 animate-pulse rounded-xl bg-brand-cream/70" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-5">
            {filteredCategories.map((category) => {
              const shownInHeader = isShownInHeader(category.slug);
              return (
                <article
                  key={category.id}
                  className="group overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_5px_22px_rgba(16,44,36,0.035)] transition-all hover:-translate-y-0.5 hover:border-brand-gold-dark/35 hover:shadow-[0_12px_30px_rgba(16,44,36,0.09)]"
                >
                  <div className="relative aspect-[16/7] overflow-hidden bg-brand-cream">
                    <img
                      src={category.image || "/placeholder.svg"}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-forest/35 via-transparent to-black/10" />
                    <span
                      className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold shadow-sm backdrop-blur ${
                        shownInHeader
                          ? "bg-white/90 text-brand-forest"
                          : "bg-brand-forest/75 text-white"
                      }`}
                    >
                      {shownInHeader ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                      {shownInHeader ? "In header" : "Hidden"}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${category.name}`}
                          className="absolute right-3 top-3 h-8 w-8 rounded-lg bg-white/90 text-brand-forest shadow-sm backdrop-blur hover:bg-white"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(category)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit category
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteId(category.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete category
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="p-4">
                    <h3 className="truncate text-base font-semibold text-brand-forest">
                      {category.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-brand-muted">
                      /{category.slug}
                    </p>
                    <button
                      type="button"
                      aria-pressed={shownInHeader}
                      title={
                        shownInHeader
                          ? "Hide this category from the store header"
                          : "Show this category in the store header"
                      }
                      disabled={
                        isLoadingStoreSettings || updateStoreSettings.isPending
                      }
                      onClick={() => handleToggleHeaderShow(category.slug)}
                      className={`mt-4 flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        shownInHeader
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-50"
                          : "border-brand-forest/10 bg-brand-cream/45 text-brand-muted hover:bg-brand-cream"
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-2">
                        {shownInHeader ? (
                          <Eye className="h-4 w-4 shrink-0" />
                        ) : (
                          <EyeOff className="h-4 w-4 shrink-0" />
                        )}
                        <span className="truncate">
                          {shownInHeader ? "Shown in store header" : "Hidden from header"}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] opacity-70">
                        {shownInHeader ? "Hide" : "Show"}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-12 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-cream text-brand-forest">
              <Boxes className="h-6 w-6" />
            </span>
            <h3 className="font-semibold text-brand-forest">
              {categories.length === 0
                ? "No categories yet"
                : "No matching categories"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-brand-muted">
              {categories.length === 0
                ? "Create your first category to organize products."
                : "Try a different search or filter."}
            </p>
            {categories.length === 0 ? (
              <Button
                onClick={openCreateDialog}
                className="mt-4 h-10 rounded-xl bg-brand-gold px-4 font-semibold text-brand-forest hover:bg-brand-gold-light"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add category
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("all");
                }}
                className="mt-4 h-10 rounded-xl"
              >
                Clear filters
              </Button>
            )}
          </div>
        )}
      </section>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this category? Products in this
              category will need to be reassigned.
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
    </div>
  );
}
