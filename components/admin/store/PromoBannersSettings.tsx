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
import { GalleryImageItem } from "@/components/main/home/BookingGallerySection";
import { ShopStoryBannerData } from "@/components/main/home/ShopStoryBanner";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function PromoBannersSettings() {
  const { data: activeTemplate, isLoading: templateLoading } = useActiveTemplate();
  const { data: sections = [], isLoading: sectionsLoading } = useTemplateSections(activeTemplate?.id);
  const updateSection = useUpdateSection();

  const [bookingGallery, setBookingGallery] = useState<GalleryImageItem[]>([]);
  const [storyBanner, setStoryBanner] = useState<ShopStoryBannerData>({
    image: "",
    title: "AWARD WINNING",
    description: "",
    is_active: true,
  });

  const featuredProductsSection = sections.find((s) => s.section_type === "featured_products");

  useEffect(() => {
    if (featuredProductsSection) {
      const settings = featuredProductsSection.settings_json || {};
      setBookingGallery(Array.isArray(settings.booking_gallery) ? settings.booking_gallery : []);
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
        booking_gallery: bookingGallery.map((item, idx) => ({ ...item, sort_order: idx })),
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
            Manage the homepage booking gallery and story banner.
          </p>
        </div>
        <Button onClick={handleSave} disabled={updateSection.isPending} className="gap-2 cursor-pointer">
          <Save className="h-4 w-4" />
          {updateSection.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Booking CTA Gallery (5 Images) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Booking CTA Gallery</CardTitle>
            <CardDescription>
              Manage the horizontal gallery images displayed below the &ldquo;Book Your Table Today&rdquo; section on the homepage.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setBookingGallery((prev) => [
                ...prev,
                {
                  id: `gallery-${Date.now()}`,
                  image: "",
                  alt: `Coffee shop gallery ${prev.length + 1}`,
                  is_active: true,
                  sort_order: prev.length,
                },
              ])
            }
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Image ({bookingGallery.length})
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {bookingGallery.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No gallery images configured yet. Click &ldquo;Add Image&rdquo; to upload up to 5 images.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bookingGallery.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-xl border p-4 space-y-3 bg-muted/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Image #{index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === 0}
                        onClick={() => {
                          setBookingGallery((prev) => {
                            const next = [...prev];
                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                            return next;
                          });
                        }}
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        disabled={index === bookingGallery.length - 1}
                        onClick={() => {
                          setBookingGallery((prev) => {
                            const next = [...prev];
                            [next[index], next[index + 1]] = [next[index + 1], next[index]];
                            return next;
                          });
                        }}
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() =>
                          setBookingGallery((prev) => prev.filter((_, i) => i !== index))
                        }
                        aria-label="Delete image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <ImageUpload
                    value={item.image}
                    onChange={(url) =>
                      setBookingGallery((prev) =>
                        prev.map((g, i) => (i === index ? { ...g, image: url } : g))
                      )
                    }
                  />

                  <Input
                    value={item.alt || ""}
                    onChange={(e) =>
                      setBookingGallery((prev) =>
                        prev.map((g, i) => (i === index ? { ...g, alt: e.target.value } : g))
                      )
                    }
                    placeholder="Image description (alt text)"
                  />

                  <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.is_active !== false}
                      onChange={(e) =>
                        setBookingGallery((prev) =>
                          prev.map((g, i) =>
                            i === index ? { ...g, is_active: e.target.checked } : g
                          )
                        )
                      }
                      className="rounded border-gray-300"
                    />
                    Active (visible on homepage)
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
            Full-width background image banner displayed above the Footer on the homepage.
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
                Active (visible on homepage)
              </label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
