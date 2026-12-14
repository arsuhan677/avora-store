import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/utils/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface CsvRow {
  name: string;
  slug: string;
  sku: string;
  price: string;
  sale_price?: string;
  stock: string;
  category_name?: string;
  short_description?: string;
  description?: string;
  images?: string;
  is_new?: string;
  is_best_seller?: string;
  is_featured?: string;
  is_active?: string;
}

interface UploadResult {
  success: number;
  failed: number;
  errors: string[];
}

interface CsvCategoryResolution {
  categoryIds: Map<string, string>;
  failures: Map<string, string>;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) =>
    h
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, ""),
  );

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = values[i] || "";
    });
    return row as unknown as CsvRow;
  });
}

function generateSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function downloadSampleCsv() {
  const headers =
    "name,sku,price,sale_price,stock,category_name,short_description,description,images,is_new,is_best_seller,is_featured,is_active";
  const sampleRow =
    '"Sample Product","SKU-001","100","80","50","Category Name","Short desc","Full description","https://example.com/img1.jpg|https://example.com/img2.jpg","false","false","false","true"';
  const csv = `${headers}\n${sampleRow}`;
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "products_sample.csv";
  a.click();
  URL.revokeObjectURL(url);
}

async function resolveCsvCategories(
  supabase: ReturnType<typeof createClient>,
  rows: CsvRow[],
): Promise<CsvCategoryResolution> {
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name");
  if (error) throw error;

  const categoryIds = new Map(
    (categories || []).map((category) => [
      category.name.trim().toLowerCase(),
      category.id,
    ]),
  );
  const categoriesToCreate = new Map<
    string,
    { name: string; image: string }
  >();
  const failures = new Map<string, string>();
  const fallbackCategoryImage =
    rows
      .flatMap((row) => row.images?.split("|") || [])
      .map((image) => image.trim())
      .find(Boolean) ||
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80";

  for (const row of rows) {
    const name = row.category_name?.trim();
    if (!name) continue;

    const key = name.toLowerCase();
    if (categoryIds.has(key)) continue;

    const image =
      row.images
        ?.split("|")
        .map((value) => value.trim())
        .find(Boolean) || "";
    const existing = categoriesToCreate.get(key);
    if (existing) {
      if (!existing.image && image) existing.image = image;
    } else {
      categoriesToCreate.set(key, { name, image });
    }
  }

  for (const [key, category] of categoriesToCreate) {
    const { data: createdCategory, error: categoryError } = await supabase
      .from("categories")
      .insert({
        name: category.name,
        slug: `skilltax-${generateSlug(category.name)}`,
        image: category.image || fallbackCategoryImage,
      })
      .select("id")
      .single();

    if (categoryError) {
      failures.set(key, categoryError.message);
    } else {
      categoryIds.set(key, createdCategory.id);
    }
  }

  return { categoryIds, failures };
}

export function CsvProductUpload() {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [resultAction, setResultAction] = useState<"import" | "categories">(
    "import",
  );
  const [preview, setPreview] = useState<CsvRow[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Please select a CSV file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCsv(text);
      if (rows.length === 0) {
        toast.error("CSV file is empty or has no data rows");
        return;
      }
      setPreview(rows);
      setResult(null);
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    const supabase = createClient();
    if (preview.length === 0) return;

    setUploading(true);
    setProgress(0);
    setResultAction("import");
    const errors: string[] = [];
    let success = 0;

    let categoryResolution: CsvCategoryResolution;
    try {
      categoryResolution = await resolveCsvCategories(supabase, preview);
    } catch (error) {
      const message = `Unable to load categories: ${
        error instanceof Error ? error.message : String(error)
      }`;
      setResult({ success: 0, failed: preview.length, errors: [message] });
      setUploading(false);
      toast.error(message);
      return;
    }

    for (let i = 0; i < preview.length; i++) {
      const row = preview[i];
      const rowNum = i + 2; // +2 for header + 0-index

      if (!row.name || !row.sku || !row.price) {
        errors.push(
          `Row ${rowNum}: Missing required fields (name, sku, price)`,
        );
        setProgress(Math.round(((i + 1) / preview.length) * 100));
        continue;
      }

      const price = parseFloat(row.price);
      if (isNaN(price) || price <= 0) {
        errors.push(`Row ${rowNum}: Invalid price "${row.price}"`);
        setProgress(Math.round(((i + 1) / preview.length) * 100));
        continue;
      }

      const salePrice = row.sale_price ? parseFloat(row.sale_price) : null;
      const stock = row.stock ? parseInt(row.stock) : 0;
      const categoryName = row.category_name?.trim();
      const categoryKey = categoryName?.toLowerCase();
      const categoryId = categoryKey
        ? categoryResolution.categoryIds.get(categoryKey) || null
        : null;

      if (categoryKey && !categoryId) {
        const reason =
          categoryResolution.failures.get(categoryKey) ||
          "Category could not be created";
        errors.push(
          `Row ${rowNum}: Category "${categoryName}" could not be created: ${reason}`,
        );
        setProgress(Math.round(((i + 1) / preview.length) * 100));
        continue;
      }

      const images = row.images
        ? row.images
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      const toBool = (val?: string) =>
        val?.toLowerCase() === "true" || val === "1";

      const productData = {
        name: row.name,
        slug: row.slug || generateSlug(row.name),
        sku: row.sku,
        price,
        sale_price: salePrice,
        stock: isNaN(stock) ? 0 : stock,
        category_id: categoryId,
        short_description: row.short_description || null,
        description: row.description || null,
        images,
        is_new: toBool(row.is_new),
        is_best_seller: toBool(row.is_best_seller),
        is_featured: toBool(row.is_featured),
        is_active: row.is_active !== undefined ? toBool(row.is_active) : true,
      };

      const { error } = await supabase
        .from("products")
        .upsert(productData, { onConflict: "sku" });
      if (error) {
        errors.push(`Row ${rowNum} ("${row.name}"): ${error.message}`);
      } else {
        success++;
      }

      setProgress(Math.round(((i + 1) / preview.length) * 100));
    }

    setResult({ success, failed: errors.length, errors });
    setUploading(false);
    if (success > 0) {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(`${success} product(s) imported successfully`);
    }
  };

  const handleAssignCategories = async () => {
    if (preview.length === 0) return;

    setUploading(true);
    setProgress(0);
    setResult(null);
    setResultAction("categories");
    const errors: string[] = [];
    let success = 0;

    try {
      const supabase = createClient();
      const { categoryIds, failures } = await resolveCsvCategories(
        supabase,
        preview,
      );
      const rowsByCategory = new Map<string, { id: string; skus: string[] }>();

      preview.forEach((row, index) => {
        const rowNum = index + 2;
        const sku = row.sku?.trim();
        const categoryKey = row.category_name?.trim().toLowerCase();
        if (!sku) {
          errors.push(`Row ${rowNum}: Missing SKU`);
          return;
        }
        if (!categoryKey) {
          errors.push(`Row ${rowNum}: Missing category_name`);
          return;
        }

        const categoryId = categoryIds.get(categoryKey);
        if (!categoryId) {
          errors.push(
            `Row ${rowNum}: Category "${row.category_name}" could not be created: ${
              failures.get(categoryKey) || "Category could not be created"
            }`,
          );
          return;
        }

        const group = rowsByCategory.get(categoryKey);
        if (group) {
          group.skus.push(sku);
        } else {
          rowsByCategory.set(categoryKey, { id: categoryId, skus: [sku] });
        }
      });

      for (const [categoryKey, group] of rowsByCategory) {
        const skus = [...new Set(group.skus)];
        const { data: products, error: lookupError } = await supabase
          .from("products")
          .select("sku")
          .in("sku", skus);
        if (lookupError) {
          errors.push(
            `Category "${categoryKey}": Unable to find matching products: ${lookupError.message}`,
          );
          continue;
        }

        const matchedSkus = (products || []).map((product) => product.sku);
        const matchedSet = new Set(matchedSkus);
        for (const sku of skus) {
          if (!matchedSet.has(sku)) {
            errors.push(`SKU "${sku}" was not found; category was not assigned`);
          }
        }
        if (matchedSkus.length === 0) continue;

        const { error: updateError } = await supabase
          .from("products")
          .update({ category_id: group.id })
          .in("sku", matchedSkus);
        if (updateError) {
          errors.push(
            `Category "${categoryKey}": Unable to assign matching products: ${updateError.message}`,
          );
          continue;
        }
        success += matchedSkus.length;
      }

      setResult({ success, failed: errors.length, errors });
      if (success > 0) {
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        queryClient.invalidateQueries({ queryKey: ["menu_products"] });
        toast.success(`Categories updated for ${success} product(s)`);
      }
      if (errors.length > 0) {
        toast.error(`${errors.length} CSV row(s) could not be categorized`);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected category sync error";
      console.error("Unable to assign CSV product categories.", error);
      setResult({ success, failed: errors.length + 1, errors: [...errors, message] });
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setPreview([]);
    setResult(null);
    setProgress(0);
    setResultAction("import");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => (open ? setIsOpen(true) : handleClose())}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="h-4 w-4 mr-2" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Products from CSV</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Sample download */}
          <Button
            variant="link"
            size="sm"
            className="p-0 h-auto"
            onClick={downloadSampleCsv}
          >
            <Download className="h-4 w-4 mr-1" />
            Download sample CSV template
          </Button>

          {/* File input */}
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-3">
              Select a CSV file with columns: name, sku, price,
              sale_price, stock, category_name, short_description, description,
              images (pipe-separated URLs), is_new, is_best_seller,
              is_featured, is_active
            </p>
            <p className="text-xs text-muted-foreground mb-3">
              Missing categories are created automatically. Products with an
              existing SKU are updated instead of duplicated.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
              id="csv-upload"
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              Choose CSV File
            </Button>
          </div>

          {/* Preview */}
          {preview.length > 0 && !result && (
            <div>
              <p className="text-sm font-medium mb-2">
                Preview: {preview.length} product(s) found
              </p>
              <div className="overflow-x-auto max-h-48 border border-border rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-secondary/50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">Name</th>
                      <th className="px-3 py-2 text-left">SKU</th>
                      <th className="px-3 py-2 text-left">Price</th>
                      <th className="px-3 py-2 text-left">Stock</th>
                      <th className="px-3 py-2 text-left">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {preview.slice(0, 10).map((row, i) => (
                      <tr key={i}>
                        <td className="px-3 py-1.5">{i + 1}</td>
                        <td className="px-3 py-1.5 max-w-[150px] truncate">
                          {row.name}
                        </td>
                        <td className="px-3 py-1.5">{row.sku}</td>
                        <td className="px-3 py-1.5">{row.price}</td>
                        <td className="px-3 py-1.5">{row.stock || "0"}</td>
                        <td className="px-3 py-1.5">
                          {row.category_name || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 10 && (
                  <p className="text-xs text-muted-foreground text-center py-1">
                    ...and {preview.length - 10} more rows
                  </p>
                )}
              </div>

              {uploading && (
                <div className="mt-3">
                  {resultAction === "import" ? (
                    <>
                      <Progress value={progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        Importing... {progress}%
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Assigning categories by SKU...
                    </p>
                  )}
                </div>
              )}

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Button
                  className="btn-accent w-full"
                  onClick={handleUpload}
                  disabled={uploading}
                >
                  {uploading && resultAction === "import"
                    ? "Importing..."
                    : `Import ${preview.length} Product(s)`}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleAssignCategories}
                  disabled={uploading}
                >
                  {uploading && resultAction === "categories"
                    ? "Assigning..."
                    : "Assign Categories Only"}
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Category-only assignment matches existing products by SKU and
                does not change prices, stock, or other product details.
              </p>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span>
                  {resultAction === "categories"
                    ? `Categories assigned to ${result.success} product(s)`
                    : `${result.success} imported successfully`}
                </span>
              </div>
              {result.failed > 0 && (
                <>
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-5 w-5" />
                    <span>{result.failed} failed</span>
                  </div>
                  <div className="max-h-32 overflow-y-auto bg-secondary/50 rounded-lg p-3 text-xs space-y-1">
                    {result.errors.map((err, i) => (
                      <p key={i} className="text-destructive">
                        {err}
                      </p>
                    ))}
                  </div>
                </>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={handleClose}
              >
                Close
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
