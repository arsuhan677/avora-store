"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useSiteSettings,
  useUpdateSiteSettings,
} from "@/contexts/SiteSettingsContext";
import { getCountryByCode, getDefaultCountry } from "@/data/countries";
import {
  useStoreSettings,
  useUpdateStoreSettings,
} from "@/hooks/useStoreSettings";
import {
  testCapiEvent,
  testPixelConnection,
  validatePixelId,
} from "@/lib/facebook-pixel";
import { createClient } from "@/utils/supabase/client";
import { Globe, Megaphone, Palette, Store } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { GlobalSettingsTab } from "./GlobalSettingsTab";
import { MarketingSettingsTab } from "./MarketingSettingsTab";
import { StoreSettingsTab } from "./StoreSettingsTab";
import { ThemeSettingsTab } from "./ThemeSettingsTab";

async function getFunctionErrorMessage(error: unknown): Promise<string> {
  if (
    error instanceof Error &&
    "context" in error &&
    error.context instanceof Response
  ) {
    try {
      const body: unknown = await error.context.clone().json();
      if (
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "string"
      ) {
        return body.error;
      }
    } catch {
      // Fall back to the Functions client error when the response is not JSON.
    }
  }

  return error instanceof Error ? error.message : "Unknown error";
}

export default function AdminSettings() {
  const { settings, t, isLoading: siteLoading } = useSiteSettings();
  const { data: storeSettings, isLoading: storeLoading } = useStoreSettings();
  const updateSettings = useUpdateSiteSettings();
  const updateStoreSettings = useUpdateStoreSettings();

  const [formData, setFormData] = useState({
    countryCode: settings.default_country_code,
    countryName: settings.default_country_name,
    currencyCode: settings.currency_code,
    currencySymbol: settings.currency_symbol,
    currencyLocale: settings.currency_locale,
    themeAccentColor: settings.theme_accent_color || "#e85a4f",
    brand_primary: settings.brand_primary || "#1a1a2e",
    brand_secondary: settings.brand_secondary || "#f0f0f0",
    brand_accent: settings.brand_accent || "#e85a4f",
    brand_background: settings.brand_background || "#faf9f7",
    brand_foreground: settings.brand_foreground || "#1a1a2e",
    brand_muted: settings.brand_muted || "#6b7280",
    brand_border: settings.brand_border || "#e5e7eb",
    brand_card: settings.brand_card || "#ffffff",
    brand_radius: settings.brand_radius || "0.5",
    show_stock_to_visitors: settings.show_stock_to_visitors ?? true,
  });

  const [storeData, setStoreData] = useState({
    store_name: "",
    store_logo: "",
    store_favicon: "",
    store_tagline: "",
    store_email: "",
    store_phone: "",
    store_address: "",
    store_city: "",
    store_postal_code: "",
    facebook_url: "",
    instagram_url: "",
    twitter_url: "",
    youtube_url: "",
    whatsapp_number: "",
    whatsapp_order_enabled: "false",
    footer_text: "",
    topbar_text: "",
    topbar_enabled: "true",
    whatsapp_float_enabled: "true",
  });


  const [pixelData, setPixelData] = useState({
    fb_pixel_enabled: false,
    fb_pixel_id: "",
    fb_pixel_test_event_code: "",
    cookie_consent_enabled: false,
    fb_capi_enabled: false,
    fb_capi_dataset_id: "",
    fb_capi_test_event_code: "",
    fb_capi_api_version: "v20.0",
  });

  const [countryOpen, setCountryOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [isTestingPixel, setIsTestingPixel] = useState(false);
  const [pixelTestResult, setPixelTestResult] = useState<
    "success" | "error" | null
  >(null);
  const [isTestingCapi, setIsTestingCapi] = useState(false);
  const [capiTestResult, setCapiTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // CAPI Token state
  const [capiToken, setCapiToken] = useState("");
  const [capiTokenMasked, setCapiTokenMasked] = useState<string | null>(null);
  const [hasCapiToken, setHasCapiToken] = useState(false);
  const [isSavingToken, setIsSavingToken] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [showTokenValue, setShowTokenValue] = useState(false);
  const [tokenLastUpdated, setTokenLastUpdated] = useState<string | null>(null);
  const supabase = createClient();

  const fetchTokenStatus = useCallback(async () => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) throw new Error("Please sign in again to check the token.");

      const { data, error } = await supabase.functions.invoke("manage-capi-token", {
        method: "GET",
      });
      if (error) throw error;
      if (!data?.success) {
        throw new Error(data?.error || "Unexpected response from token service.");
      }

      setHasCapiToken(Boolean(data.has_token));
      setCapiTokenMasked(data.masked || null);
      setTokenLastUpdated(data.updated_at || null);
    } catch (error) {
      const message = await getFunctionErrorMessage(error);
      toast.error(`Could not check the saved CAPI token: ${message}`);
    }
  }, []);

  useEffect(() => {
    fetchTokenStatus();
  }, [fetchTokenStatus]);

  useEffect(() => {
    if (settings) {
      setFormData({
        countryCode: settings.default_country_code,
        countryName: settings.default_country_name,
        currencyCode: settings.currency_code,
        currencySymbol: settings.currency_symbol,
        currencyLocale: settings.currency_locale,
        themeAccentColor: settings.theme_accent_color || "#e85a4f",
        brand_primary: settings.brand_primary || "#1a1a2e",
        brand_secondary: settings.brand_secondary || "#f0f0f0",
        brand_accent: settings.brand_accent || "#e85a4f",
        brand_background: settings.brand_background || "#faf9f7",
        brand_foreground: settings.brand_foreground || "#1a1a2e",
        brand_muted: settings.brand_muted || "#6b7280",
        brand_border: settings.brand_border || "#e5e7eb",
        brand_card: settings.brand_card || "#ffffff",
        brand_radius: settings.brand_radius || "0.5",
        show_stock_to_visitors: settings.show_stock_to_visitors ?? true,
      });
      setPixelData({
        fb_pixel_enabled: settings.fb_pixel_enabled,
        fb_pixel_id: settings.fb_pixel_id || "",
        fb_pixel_test_event_code: settings.fb_pixel_test_event_code || "",
        cookie_consent_enabled: settings.cookie_consent_enabled,
        fb_capi_enabled: settings.fb_capi_enabled || false,
        fb_capi_dataset_id: settings.fb_capi_dataset_id || "",
        fb_capi_test_event_code: settings.fb_capi_test_event_code || "",
        fb_capi_api_version: settings.fb_capi_api_version || "v20.0",
      });
    }
  }, [settings]);

  useEffect(() => {
    if (storeSettings) setStoreData(storeSettings);
  }, [storeSettings]);

  const handleCountrySelect = (countryCode: string) => {
    const country = getCountryByCode(countryCode);
    if (country) {
      setFormData({
        ...formData,
        countryCode: country.code,
        countryName: country.name,
        currencyCode: country.currencyCode,
        currencySymbol: country.currencySymbol,
        currencyLocale: country.currencyLocale,
      });
    }
    setCountryOpen(false);
  };

  const handleReset = () => {
    const d = getDefaultCountry();
    setFormData({
      countryCode: d.code,
      countryName: d.name,
      currencyCode: d.currencyCode,
      currencySymbol: d.currencySymbol,
      currencyLocale: d.currencyLocale,
      themeAccentColor: "#e85a4f",
      brand_primary: "#1a1a2e",
      brand_secondary: "#f0f0f0",
      brand_accent: "#e85a4f",
      brand_background: "#faf9f7",
      brand_foreground: "#1a1a2e",
      brand_muted: "#6b7280",
      brand_border: "#e5e7eb",
      brand_card: "#ffffff",
      brand_radius: "0.5",
      show_stock_to_visitors: true,
    });
  };

  const handleSiteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.countryCode) {
      toast.error("Please select a country");
      return;
    }
    try {
      await updateSettings.mutateAsync({
        default_country_code: formData.countryCode,
        default_country_name: formData.countryName,
        currency_code: formData.currencyCode,
        currency_symbol: formData.currencySymbol,
        currency_locale: formData.currencyLocale,
        language: "en",
        theme_accent_color: formData.brand_accent,
        brand_primary: formData.brand_primary,
        brand_secondary: formData.brand_secondary,
        brand_accent: formData.brand_accent,
        brand_background: formData.brand_background,
        brand_foreground: formData.brand_foreground,
        brand_muted: formData.brand_muted,
        brand_border: formData.brand_border,
        brand_card: formData.brand_card,
        brand_radius: formData.brand_radius,
        show_stock_to_visitors: formData.show_stock_to_visitors,
      } as any);
      toast.success(t("admin.settingsSaved"));
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handleStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateStoreSettings.mutateAsync(storeData);
      toast.success("Store settings saved successfully");
    } catch {
      toast.error("Failed to save store settings");
    }
  };

  const handlePixelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pixelData.fb_pixel_enabled) {
      if (!pixelData.fb_pixel_id.trim()) {
        toast.error("Please enter a Facebook Pixel ID");
        return;
      }
      if (!validatePixelId(pixelData.fb_pixel_id.trim())) {
        toast.error("Pixel ID must be 10-20 digits");
        return;
      }
    }
    if (pixelData.fb_capi_enabled) {
      if (
        !pixelData.fb_capi_dataset_id.trim() &&
        !pixelData.fb_pixel_id.trim()
      ) {
        toast.error("Please enter a Dataset ID or Pixel ID for Conversion API");
        return;
      }
    }
    try {
      await updateSettings.mutateAsync({
        fb_pixel_enabled: pixelData.fb_pixel_enabled,
        fb_pixel_id: pixelData.fb_pixel_id.trim() || null,
        fb_pixel_test_event_code:
          pixelData.fb_pixel_test_event_code.trim() || null,
        cookie_consent_enabled: pixelData.cookie_consent_enabled,
        fb_capi_enabled: pixelData.fb_capi_enabled,
        fb_capi_dataset_id: pixelData.fb_capi_dataset_id.trim() || null,
        fb_capi_test_event_code:
          pixelData.fb_capi_test_event_code.trim() || null,
        fb_capi_api_version: pixelData.fb_capi_api_version || "v20.0",
      } as any);
      toast.success("Marketing settings saved successfully");
    } catch {
      toast.error("Failed to save marketing settings");
    }
  };

  const handleSaveToken = async () => {
    if (!capiToken.trim()) {
      toast.error("Please enter an access token");
      return;
    }
    setIsSavingToken(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-capi-token", {
        body: { access_token: capiToken.trim() },
      });
      if (error) throw error;
      if (!data?.success) {
        throw new Error(data?.error || "Unexpected response from token service.");
      }

      toast.success("Access token saved securely");
      setCapiToken("");
      setShowTokenInput(false);
      await fetchTokenStatus();
    } catch (error) {
      const message = await getFunctionErrorMessage(error);
      toast.error(`Failed to save access token: ${message}`);
    } finally {
      setIsSavingToken(false);
    }
  };

  const handleTestPixel = async () => {
    if (!pixelData.fb_pixel_id.trim()) {
      toast.error("Enter a Pixel ID first");
      return;
    }
    if (!validatePixelId(pixelData.fb_pixel_id.trim())) {
      toast.error("Invalid Pixel ID format");
      return;
    }
    setIsTestingPixel(true);
    setPixelTestResult(null);
    try {
      const result = await testPixelConnection(pixelData.fb_pixel_id.trim());
      setPixelTestResult(result ? "success" : "error");
      if (result) {
        toast.success("Pixel connection successful!");
      } else {
        toast.error("Could not verify pixel. Check the ID or try again.");
      }
    } catch {
      setPixelTestResult("error");
      toast.error("Failed to test pixel connection");
    } finally {
      setIsTestingPixel(false);
    }
  };

  const handleTestCapi = async () => {
    setIsTestingCapi(true);
    setCapiTestResult(null);
    try {
      const result = await testCapiEvent();
      setCapiTestResult({
        success: result.success,
        message: result.success
          ? "Test event sent successfully!"
          : result.error || "Failed",
      });
      if (result.success) {
        toast.success("CAPI test event sent!");
      } else {
        toast.error(result.error || "CAPI test failed");
      }
    } catch {
      setCapiTestResult({ success: false, message: "Unexpected error" });
      toast.error("Failed to test CAPI");
    } finally {
      setIsTestingCapi(false);
    }
  };

  if (siteLoading || storeLoading) {
    return (
      <div className="mx-auto max-w-[1500px] animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-brand-cream" />
          <div className="h-8 w-48 rounded bg-brand-cream" />
          <div className="h-4 w-80 max-w-full rounded bg-brand-cream/70" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-11 rounded-xl bg-brand-cream" />
          ))}
        </div>
        <div className="min-h-80 rounded-2xl border border-brand-forest/10 bg-white p-6 shadow-sm" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-8">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
          Store management
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-brand-forest sm:text-3xl">
          {t("admin.settingsTitle")}
        </h1>
        <p className="text-sm text-brand-muted">
          Configure your store profile, regional preferences, visual identity,
          and marketing integrations.
        </p>
      </header>

      <Tabs defaultValue="store" className="space-y-5">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-none border-0 bg-transparent p-0 shadow-none group-data-horizontal/tabs:h-auto md:grid-cols-4">
          <TabsTrigger
            value="store"
            className="h-12 w-full gap-2 rounded-xl border border-brand-forest/10 bg-white px-3 text-xs font-semibold text-brand-muted shadow-sm transition-all hover:border-brand-gold/40 hover:bg-brand-cream/60 data-active:border-brand-forest data-active:bg-brand-forest data-active:text-white data-active:shadow-md sm:text-sm"
          >
            <Store className="h-4 w-4" />
            Store Info
          </TabsTrigger>
          <TabsTrigger
            value="global"
            className="h-12 w-full gap-2 rounded-xl border border-brand-forest/10 bg-white px-3 text-xs font-semibold text-brand-muted shadow-sm transition-all hover:border-brand-gold/40 hover:bg-brand-cream/60 data-active:border-brand-forest data-active:bg-brand-forest data-active:text-white data-active:shadow-md sm:text-sm"
          >
            <Globe className="h-4 w-4" />
            {t("admin.globalSettings")}
          </TabsTrigger>
          <TabsTrigger
            value="theme"
            className="h-12 w-full gap-2 rounded-xl border border-brand-forest/10 bg-white px-3 text-xs font-semibold text-brand-muted shadow-sm transition-all hover:border-brand-gold/40 hover:bg-brand-cream/60 data-active:border-brand-forest data-active:bg-brand-forest data-active:text-white data-active:shadow-md sm:text-sm"
          >
            <Palette className="h-4 w-4" />
            Theme
          </TabsTrigger>
          <TabsTrigger
            value="marketing"
            className="h-12 w-full gap-2 rounded-xl border border-brand-forest/10 bg-white px-3 text-xs font-semibold text-brand-muted shadow-sm transition-all hover:border-brand-gold/40 hover:bg-brand-cream/60 data-active:border-brand-forest data-active:bg-brand-forest data-active:text-white data-active:shadow-md sm:text-sm"
          >
            <Megaphone className="h-4 w-4" />
            Marketing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="mt-0">
          <StoreSettingsTab
            storeData={storeData}
            setStoreData={setStoreData}
            onSubmit={handleStoreSubmit}
            isPending={updateStoreSettings.isPending}
          />
        </TabsContent>

        <TabsContent value="global" className="mt-0">
          <GlobalSettingsTab
            formData={formData}
            setFormData={(partial) => setFormData({ ...formData, ...partial })}
            activeSettings={settings}
            countryOpen={countryOpen}
            setCountryOpen={setCountryOpen}
            currencyOpen={currencyOpen}
            setCurrencyOpen={setCurrencyOpen}
            onCountrySelect={handleCountrySelect}
            onReset={handleReset}
            onSubmit={handleSiteSubmit}
            isPending={updateSettings.isPending}
            t={t}
          />
        </TabsContent>

        <TabsContent value="theme" className="mt-0">
          <ThemeSettingsTab
            formData={formData}
            setFormData={(partial) => setFormData({ ...formData, ...partial })}
            onSubmit={handleSiteSubmit}
            onReset={handleReset}
            isPending={updateSettings.isPending}
          />
        </TabsContent>

        <TabsContent value="marketing" className="mt-0">
          <MarketingSettingsTab
            pixelData={pixelData}
            setPixelData={setPixelData}
            isTestingPixel={isTestingPixel}
            pixelTestResult={pixelTestResult}
            onTestPixel={handleTestPixel}
            setPixelTestResult={setPixelTestResult}
            capiToken={capiToken}
            setCapiToken={setCapiToken}
            capiTokenMasked={capiTokenMasked}
            hasCapiToken={hasCapiToken}
            isSavingToken={isSavingToken}
            showTokenInput={showTokenInput}
            setShowTokenInput={setShowTokenInput}
            showTokenValue={showTokenValue}
            setShowTokenValue={setShowTokenValue}
            tokenLastUpdated={tokenLastUpdated}
            onSaveToken={handleSaveToken}
            isTestingCapi={isTestingCapi}
            capiTestResult={capiTestResult}
            onTestCapi={handleTestCapi}
            onSubmit={handlePixelSubmit}
            isPending={updateSettings.isPending}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
