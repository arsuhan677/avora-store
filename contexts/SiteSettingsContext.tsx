"use client";
import { createClient } from "@/utils/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, {
  createContext,
  useCallback,
  useContext,
} from "react";
import enTranslations from "../il8n/translations/en.json";

const loadedTranslations = enTranslations;

export interface SiteSettings {
  id: string;
  default_country_code: string;
  default_country_name: string;
  currency_code: string;
  currency_symbol: string;
  currency_locale: string;
  language: "en";
  updated_at: string;
  // Facebook Pixel fields
  fb_pixel_enabled: boolean;
  fb_pixel_id: string | null;
  fb_pixel_test_event_code: string | null;
  cookie_consent_enabled: boolean;
  // Theme settings (legacy)
  theme_accent_color: string;
  // Brand theme colors
  brand_primary: string;
  brand_secondary: string;
  brand_accent: string;
  brand_background: string;
  brand_foreground: string;
  brand_muted: string;
  brand_border: string;
  brand_card: string;
  brand_radius: string;
  // Conversion API fields
  fb_capi_enabled: boolean;
  fb_capi_dataset_id: string | null;
  fb_capi_test_event_code: string | null;
  fb_capi_api_version: string;
  // Stock visibility
  show_stock_to_visitors: boolean;
}



const defaultSettings: SiteSettings = {
  id: "global",
  default_country_code: "BD",
  default_country_name: "Bangladesh",
  currency_code: "BDT",
  currency_symbol: "৳",
  currency_locale: "bn-BD",
  language: "en",
  updated_at: new Date().toISOString(),
  fb_pixel_enabled: false,
  fb_pixel_id: null,
  fb_pixel_test_event_code: null,
  cookie_consent_enabled: false,
  theme_accent_color: "#7f2929",
  brand_primary: "#2f2b2b",
  brand_secondary: "#f3efef",
  brand_accent: "#7f2929",
  brand_background: "#faf8f7",
  brand_foreground: "#2f2b2b",
  brand_muted: "#6e6868",
  brand_border: "#e7e0e0",
  brand_card: "#ffffff",
  brand_radius: "0.5",
  fb_capi_enabled: false,
  fb_capi_dataset_id: null,
  fb_capi_test_event_code: null,
  fb_capi_api_version: "v20.0",
  show_stock_to_visitors: true,
};

interface SiteSettingsContextType {
  settings: SiteSettings;
  isLoading: boolean;
  isError: boolean;
  t: (key: string) => string;
  formatCurrency: (amount: number) => string;
  refetch: () => void;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(
  undefined,
);
const supabase = createClient();

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    data: settings,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("id", "global")
        .maybeSingle();

      if (error) throw error;
      return (data as SiteSettings) || defaultSettings;
    },
    staleTime: 30 * 1000, // 30 seconds - ensures quick propagation after admin saves
    retry: 2,
  });

  const activeSettings = settings || defaultSettings;

  // Translation function
  const t = useCallback(
    (key: string): string => {
      const keys = key.split(".");
      let value: unknown = loadedTranslations;

      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          // Fallback to English
          value = loadedTranslations;
          for (const fallbackKey of keys) {
            if (value && typeof value === "object" && fallbackKey in value) {
              value = (value as Record<string, unknown>)[fallbackKey];
            } else {
              return key; // Return key if not found
            }
          }
          break;
        }
      }

      return typeof value === "string" ? value : key;
    },
    [],
  );

  // Currency formatting function
  const formatCurrency = useCallback(
    (amount: number): string => {
      try {
        // Keep BDT amounts in English numerals for the storefront.
        if (activeSettings.currency_code === "BDT") {
          const formattedAmount = new Intl.NumberFormat("en-US", {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          }).format(amount);
          return `BDT ${formattedAmount}`;
        }

        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: activeSettings.currency_code,
          minimumFractionDigits: 0,
          maximumFractionDigits: 2,
        }).format(amount);
      } catch {
        // Fallback if locale/currency is not supported
        return `${activeSettings.currency_symbol}${amount.toFixed(2)}`;
      }
    },
    [
      activeSettings.currency_code,
      activeSettings.currency_symbol,
    ],
  );

  return (
    <SiteSettingsContext.Provider
      value={{
        settings: activeSettings,
        isLoading,
        isError,
        t,
        formatCurrency,
        refetch,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error(
      "useSiteSettings must be used within a SiteSettingsProvider",
    );
  }
  return context;
};

// Hook for admin to update settings
export const useUpdateSiteSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      settings: Partial<Omit<SiteSettings, "id" | "updated_at">>,
    ) => {
      const { data, error } = await supabase
        .from("site_settings")
        .update(settings)
        .eq("id", "global")
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
    },
  });
};
