"use client";

import { ImageUpload } from "@/components/admin/ImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useActiveTemplate,
  useTemplateSections,
  useUpdateSection,
} from "@/hooks/useHomePageTemplates";
import type { PromoCardItem } from "@/components/main/home/PromoCardsSection";
import { ShopStoryBannerData } from "@/components/main/home/ShopStoryBanner";
import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function PromoBannersSettings() {
  const { data: activeTemplate, isLoading: templateLoading } = useActiveTemplate();
  const { data: sections = [], isLoading: sectionsLoading } = useTemplateSections(activeTemplate?.id);
  const updateSection = useUpdateSection();

  const [storyBanner, setStoryBanner] = useState<ShopStoryBannerData>({
    image: "",
    title: "AWARD WINNING",
    description: "",
    is_active: true,
  });
  const [promoCards, setPromoCards] = useState<PromoCardItem[]>([]);

  const featuredProductsSection = sections.find((s) => s.section_type === "featured_products");

  useEffect(() => {
    if (featuredProductsSection) {
      const settings = featuredProductsSection.settings_json || {};
      setPromoCards(
        Array.isArray(settings.promo_cards)
          ? settings.promo_cards.slice(0, 3)
          : [],
      );
      if (settings.shop_story_banner) {
        setStoryBanner({
          image: settings.shop_story_banner.image || "",
          title: settings.shop_story_banner.title || "",
          description: settings.shop_story_banner.description || "",
          is_active: settings.shop_story_banner.is_active !== false,
        });
      }
    }
  }, [featuredProductsSection]);

  const handleSave = async () => {
    if (!featuredProductsSection) {
      toast.error("Could not find homepage layout configuration.");
      return;
    }

    try {
      const updatedSettings = {
        ...(featuredProductsSection.settings_json || {}),
        promo_cards: promoCards,
        shop_story_banner: storyBanner,
      };

      await updateSection.mutateAsync({
        id: featuredProductsSection.id,
        settings_json: updatedSettings,
      });

      toast.success("Homepage visuals updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update homepage visuals.");
    }
  };

  const isLoading = templateLoading || sectionsLoading;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground animate-pulse">Loading settings...</p>
      </div>
    );
  }

  if (!featuredProductsSection) {
    return (
      <div className="p-6 text-center border rounded-xl bg-destructive/5 border-destructive/20 text-destructive">
        <p className="font-bold">Homepage Section Mismatch</p>
        <p className="text-xs mt-1">Make sure you have an active homepage template and the "Featured Products" section is enabled.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Homepage Visuals</h1>
          <p className="text-muted-foreground mt-1">
            Manage promotional cards and the story banner displayed on the Coffee Menu page.
          </p>
        </div>
        <Button onClick={handleSave} disabled={updateSection.isPending} className="gap-2 cursor-pointer">
          <Save className="h-4 w-4" />
          {updateSection.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Homepage Promotional Cards</CardTitle>
            <CardDescription>
              Add up to three image cards displayed above Customer Reviews.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={promoCards.length >= 3}
            onClick={() =>
              setPromoCards((current) => [
                ...current,
                {
                  id: `promo-${Date.now()}`,
                  image: "",
                  title: "",
                  description: "",
                  href: "/shop",
                  is_active: true,
                },
              ])
            }
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add card
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {promoCards.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No promotional cards yet. Add up to three cards for the homepage.
            </p>
          ) : (
            <div className="grid gap-4 lg:grid-cols-3">
              {promoCards.map((card, index) => (
                <div
                  key={card.id}
                  className="space-y-3 rounded-xl border bg-muted/20 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">Card {index + 1}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete promotional card ${index + 1}`}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() =>
                        setPromoCards((current) =>
                          current.filter((item) => item.id !== card.id),
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">
                      Card image
                    </label>
                    <ImageUpload
                      folder="homepage-promos"
                      value={card.image}
                      onChange={(image) =>
                        setPromoCards((current) =>
                          current.map((item) =>
                            item.id === card.id ? { ...item, image } : item,
                          ),
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                      Title
                    </label>
                    <Input
                      value={card.title}
                      onChange={(event) =>
                        setPromoCards((current) =>
                          current.map((item) =>
                            item.id === card.id
                              ? { ...item, title: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="e.g. New Collection"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                      Short description
                    </label>
                    <Input
                      value={card.description}
                      onChange={(event) =>
                        setPromoCards((current) =>
                          current.map((item) =>
                            item.id === card.id
                              ? { ...item, description: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="Optional supporting text"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                      Link
                    </label>
                    <Input
                      value={card.href}
                      onChange={(event) =>
                        setPromoCards((current) =>
                          current.map((item) =>
                            item.id === card.id
                              ? { ...item, href: event.target.value }
                              : item,
                          ),
                        )
                      }
                      placeholder="/shop or https://..."
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={card.is_active !== false}
                      onChange={(event) =>
                        setPromoCards((current) =>
                          current.map((item) =>
                            item.id === card.id
                              ? { ...item, is_active: event.target.checked }
                              : item,
                          ),
                        )
                      }
                      className="rounded border-gray-300"
                    />
                    Active on homepage
                  </label>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shop Story / Background Banner */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Shop Story / Background Banner</CardTitle>
          <CardDescription>
            Full-width background image banner displayed on the Coffee Menu page.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-2">
                Shop Background Image
              </label>
              <ImageUpload
                value={storyBanner.image}
                onChange={(url) =>
                  setStoryBanner((prev) => ({ ...prev, image: url }))
                }
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Title
                </label>
                <Input
                  value={storyBanner.title}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., AWARD WINNING"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={storyBanner.description}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Write your coffee shop story or award details..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Product Details Link (e.g. /products/panjabi-slug)
                </label>
                <Input
                  value={(storyBanner as { primary_cta_href?: string }).primary_cta_href || ""}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({
                      ...prev,
                      primary_cta_href: e.target.value,
                    }))
                  }
                  placeholder="/products/panjabi-slug"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Price (shown on details page, hidden on banner)
                </label>
                <Input
                  type="number"
                  min={0}
                  value={(storyBanner as { price?: string }).price || ""}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({
                      ...prev,
                      price: e.target.value,
                    }))
                  }
                  placeholder="e.g., 990"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Offer End Date (Countdown)
                </label>
                <Input
                  type="datetime-local"
                  value={(storyBanner as { end_date?: string }).end_date || ""}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({
                      ...prev,
                      end_date: e.target.value,
                    }))
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={storyBanner.is_active !== false}
                  onChange={(e) =>
                    setStoryBanner((prev) => ({
                      ...prev,
                      is_active: e.target.checked,
                    }))
                  }
                  className="rounded border-gray-300"
                />
                Active (visible on Coffee Menu)
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
