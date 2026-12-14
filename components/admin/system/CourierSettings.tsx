"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  useCourierSettings,
  useSaveCourierSettings,
  useTestCourierConnection,
} from "@/hooks/useCourierSettings";
import {
  CheckCircle,
  KeyRound,
  Loader2,
  MapPin,
  PackageCheck,
  Save,
  Truck,
  XCircle,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AdminCourierSettings() {
  const { data: settings, isLoading } = useCourierSettings("steadfast");
  const saveSettings = useSaveCourierSettings();
  const testConnection = useTestCourierConnection();

  const [formData, setFormData] = useState({
    enabled: false,
    api_base_url: "https://portal.packzy.com/api/v1",
    api_key: "",
    api_secret: "",
    merchant_id: "",
    pickup_address: "",
    pickup_phone: "",
    default_weight: 0.5,
    cod_enabled: true,
    show_tracking_to_customer: false,
  });

  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  useEffect(() => {
    if (settings) {
      setFormData({
        enabled: settings.enabled,
        api_base_url:
          settings.api_base_url || "https://portal.packzy.com/api/v1",
        api_key: settings.api_key || "",
        api_secret: settings.api_secret || "",
        merchant_id: settings.merchant_id || "",
        pickup_address: settings.pickup_address || "",
        pickup_phone: settings.pickup_phone || "",
        default_weight: settings.default_weight || 0.5,
        cod_enabled: settings.cod_enabled,
        show_tracking_to_customer: settings.show_tracking_to_customer,
      });
    }
  }, [settings]);

  const handleSave = async () => {
    await saveSettings.mutateAsync({
      provider: "steadfast",
      ...formData,
    });
  };

  const handleTestConnection = async () => {
    setConnectionStatus("idle");
    try {
      const result = await testConnection.mutateAsync("steadfast");
      if (result.success) {
        setConnectionStatus("success");
        toast.success(`Connected! Balance: ${result.balance || "N/A"} BDT`);
      } else {
        setConnectionStatus("error");
        toast.error(result.error || "Connection failed");
      }
    } catch (error: any) {
      setConnectionStatus("error");
      toast.error(error.message || "Connection failed");
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1280px] animate-pulse space-y-6">
        <div className="space-y-2">
          <div className="h-3 w-36 rounded bg-brand-cream" />
          <div className="h-8 w-64 rounded bg-brand-cream" />
          <div className="h-4 w-80 max-w-full rounded bg-brand-cream/70" />
        </div>
        <div className="min-h-[560px] rounded-2xl border border-brand-forest/10 bg-white shadow-sm" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6 pb-8">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-forest/10 bg-white text-brand-forest shadow-sm">
          <Truck className="h-6 w-6 text-brand-gold-dark" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
            Delivery configuration
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-brand-forest sm:text-3xl">
            Courier Integrations
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Configure courier services for order delivery.
          </p>
        </div>
      </header>

      <Card className="overflow-hidden rounded-2xl border border-brand-forest/[0.08] bg-white shadow-[0_8px_28px_rgba(16,44,36,0.05)]">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-brand-forest/10 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-forest">
              <PackageCheck className="h-5 w-5 text-brand-gold-dark" />
            </span>
            <div className="min-w-0">
              <CardTitle className="text-lg text-brand-forest">
                Steadfast Courier
              </CardTitle>
              <CardDescription className="mt-1">
                Connect your account to create and track parcels.
              </CardDescription>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-brand-forest/10 bg-brand-cream/40 px-3 py-2">
            <div className="hidden sm:block">
              <Label htmlFor="enabled" className="text-sm font-semibold text-brand-forest">
                Integration
              </Label>
              <p className="text-xs text-brand-muted">
                {formData.enabled ? "Enabled" : "Disabled"}
              </p>
            </div>
            <Switch
              id="enabled"
              checked={formData.enabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, enabled: checked })
              }
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-6 px-4 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="space-y-4 rounded-2xl border border-brand-forest/10 bg-brand-cream/25 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-gold-dark shadow-sm">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-brand-forest">
                    API Configuration
                  </h3>
                  <p className="text-xs text-brand-muted">
                    Enter the credentials from your Steadfast account.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api_base_url">API Base URL</Label>
                <Input
                  id="api_base_url"
                  value={formData.api_base_url}
                  onChange={(e) =>
                    setFormData({ ...formData, api_base_url: e.target.value })
                  }
                  placeholder="https://portal.packzy.com/api/v1"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="api_key">API Key</Label>
                  <Input
                    id="api_key"
                    type="password"
                    value={formData.api_key}
                    onChange={(e) =>
                      setFormData({ ...formData, api_key: e.target.value })
                    }
                    placeholder="Enter API key"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api_secret">API Secret</Label>
                  <Input
                    id="api_secret"
                    type="password"
                    value={formData.api_secret}
                    onChange={(e) =>
                      setFormData({ ...formData, api_secret: e.target.value })
                    }
                    placeholder="Enter API secret"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="merchant_id">Merchant/Store ID (optional)</Label>
                <Input
                  id="merchant_id"
                  value={formData.merchant_id}
                  onChange={(e) =>
                    setFormData({ ...formData, merchant_id: e.target.value })
                  }
                  placeholder="Your Steadfast merchant ID"
                />
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-brand-forest/10 bg-brand-cream/25 p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-gold-dark shadow-sm">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-brand-forest">
                    Pickup Settings
                  </h3>
                  <p className="text-xs text-brand-muted">
                    Set the default origin details for your parcels.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pickup_address">Default Pickup Address</Label>
                <Input
                  id="pickup_address"
                  value={formData.pickup_address}
                  onChange={(e) =>
                    setFormData({ ...formData, pickup_address: e.target.value })
                  }
                  placeholder="Your store/warehouse address"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pickup_phone">Pickup Phone</Label>
                  <Input
                    id="pickup_phone"
                    value={formData.pickup_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, pickup_phone: e.target.value })
                    }
                    placeholder="+880..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default_weight">Default Weight (kg)</Label>
                  <Input
                    id="default_weight"
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.default_weight}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        default_weight: parseFloat(e.target.value) || 0.5,
                      })
                    }
                  />
                </div>
              </div>
            </section>
          </div>

          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-cream text-brand-gold-dark">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-brand-forest">
                  Delivery Options
                </h3>
                <p className="text-xs text-brand-muted">
                  Choose which courier features are available to customers.
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-brand-forest/10 bg-white p-4">
                <div>
                  <Label htmlFor="cod_enabled" className="font-semibold text-brand-forest">
                    Enable COD
                  </Label>
                  <p className="mt-1 text-sm text-brand-muted">
                    Allow Cash on Delivery orders.
                  </p>
                </div>
                <Switch
                  id="cod_enabled"
                  checked={formData.cod_enabled}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, cod_enabled: checked })
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-brand-forest/10 bg-white p-4">
                <div>
                  <Label htmlFor="show_tracking" className="font-semibold text-brand-forest">
                    Show Tracking to Customers
                  </Label>
                  <p className="mt-1 text-sm text-brand-muted">
                    Display tracking info on order confirmation.
                  </p>
                </div>
                <Switch
                  id="show_tracking"
                  checked={formData.show_tracking_to_customer}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      show_tracking_to_customer: checked,
                    })
                  }
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4 border-t border-brand-forest/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            {connectionStatus !== "idle" ? (
              <div
                role="status"
                className={`flex items-center gap-2 text-sm font-medium ${
                  connectionStatus === "success"
                    ? "text-emerald-700"
                    : "text-destructive"
                }`}
              >
                {connectionStatus === "success" ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {connectionStatus === "success"
                  ? "Connection test passed."
                  : "Connection failed. Check your API credentials and try again."}
              </div>
            ) : (
              <p className="text-sm text-brand-muted">
                Save your changes before testing the connection.
              </p>
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                onClick={handleSave}
                disabled={saveSettings.isPending}
                className="h-10 w-full rounded-xl bg-brand-forest px-5 text-white hover:bg-brand-forest/90 sm:w-auto"
              >
                {saveSettings.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Settings
              </Button>
              <Button
                variant="outline"
                onClick={handleTestConnection}
                disabled={
                  testConnection.isPending ||
                  !formData.api_key ||
                  !formData.api_secret
                }
                className="h-10 w-full rounded-xl border-brand-forest/15 bg-white px-4 text-brand-forest hover:bg-brand-cream sm:w-auto"
              >
                {testConnection.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : connectionStatus === "success" ? (
                  <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                ) : connectionStatus === "error" ? (
                  <XCircle className="mr-2 h-4 w-4 text-red-600" />
                ) : (
                  <Zap className="mr-2 h-4 w-4" />
                )}
                Test Connection
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
