"use client";

import { ProductVariant } from "@/hooks/useVariants";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedSize: string | null;
  onSizeSelect: (size: string) => void;
  selectedColor: string | null;
  onColorSelect: (color: string | null) => void;
}

const colorMap: Record<string, string> = {
  black: "#171717",
  white: "#ffffff",
  red: "#ef4444",
  blue: "#3b82f6",
  navy: "#1e3a8a",
  green: "#22c55e",
  yellow: "#eab308",
  pink: "#ec4899",
  purple: "#a855f7",
  orange: "#f97316",
  grey: "#64748b",
  gray: "#64748b",
  brown: "#78350f",
  gold: "#d97706",
  beige: "#f5f5dc",
  maroon: "#800000",
};

const variantColors = (variant: ProductVariant) =>
  variant.color
    ?.split(",")
    .map((color) => color.trim())
    .filter(Boolean) || [];

export function VariantSelector({
  variants,
  selectedSize,
  onSizeSelect,
  selectedColor,
  onColorSelect,
}: VariantSelectorProps) {
  const { t } = useSiteSettings();
  const sizes = [...new Set(variants.map((variant) => variant.size?.trim()).filter(
    (size): size is string => Boolean(size),
  ))];
  const colors = selectedSize
    ? [
        ...new Set(
          variants
            .filter((variant) => variant.size === selectedSize)
            .flatMap(variantColors),
        ),
      ]
    : sizes.length === 0
      ? [...new Set(variants.flatMap(variantColors))]
      : [];

  const handleSizeSelect = (size: string) => {
    onSizeSelect(size);
    if (
      selectedColor &&
      !variants
        .filter((variant) => variant.size === size)
        .flatMap(variantColors)
        .some((color) => color.toLowerCase() === selectedColor.toLowerCase())
    ) {
      onColorSelect(null);
    }
  };

  const handleColorSelect = (color: string) => {
    onColorSelect(color);
  };

  const isSizeAvailable = (size: string) =>
    variants.some(
      (variant) =>
        variant.is_active &&
        variant.stock > 0 &&
        variant.size === size &&
        (!selectedColor ||
          variantColors(variant).some(
            (variantColor) =>
              variantColor.toLowerCase() === selectedColor.toLowerCase(),
          )),
    );

  const isColorAvailable = (color: string) =>
    variants.some(
      (variant) =>
        variant.is_active &&
        variant.stock > 0 &&
        variantColors(variant).some(
          (variantColor) =>
            variantColor.toLowerCase() === color.toLowerCase(),
        ) &&
        (!selectedSize || variant.size === selectedSize),
    );

  return (
    <div className="space-y-5">
      {sizes.length > 0 && (
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-foreground">
            {t("product.size")}
            {selectedSize && (
              <span className="ml-2 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-bold normal-case text-accent">
                {selectedSize}
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const isSelected = selectedSize === size;
              const isAvailable = isSizeAvailable(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={!isAvailable}
                  onClick={() => handleSizeSelect(size)}
                  className={cn(
                    "min-w-12 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors",
                    isSelected
                      ? "border-accent bg-accent text-accent-foreground"
                      : isAvailable
                        ? "border-border bg-card text-foreground hover:border-accent/50"
                        : "cursor-not-allowed border-border/40 bg-muted/40 text-muted-foreground/50 line-through",
                  )}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-extrabold uppercase tracking-wider text-foreground">
            {t("product.color")}
            {selectedColor && (
              <span className="ml-2 rounded-md bg-accent/10 px-2 py-0.5 text-xs font-bold normal-case text-accent">
                {selectedColor}
              </span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const isSelected =
                selectedColor?.toLowerCase() === color.toLowerCase();
              const isAvailable = isColorAvailable(color);
              const colorHex = colorMap[color.toLowerCase()];
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={color}
                  aria-pressed={isSelected}
                  disabled={!isAvailable}
                  onClick={() => handleColorSelect(color)}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors",
                    isSelected
                      ? "border-accent bg-accent/10 text-accent ring-1 ring-accent/30"
                      : isAvailable
                        ? "border-border bg-card text-foreground hover:border-accent/50"
                        : "cursor-not-allowed border-border/40 bg-muted/40 text-muted-foreground/50 line-through",
                  )}
                >
                  {colorHex && (
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-black/20"
                      style={{ backgroundColor: colorHex }}
                    />
                  )}
                  {color}
                  {isSelected && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

    </div>
  );
}
