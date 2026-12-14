import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useCourierSettings,
  useCreateCourierParcel,
  useTrackCourierStatus,
} from "@/hooks/useCourierSettings";
import { Order } from "@/hooks/useOrders";
import { format } from "date-fns";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  Package,
  Printer,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useState } from "react";

interface OrderCourierSectionProps {
  order: Order & {
    courier_provider?: string | null;
    courier_status?: string | null;
    courier_tracking_id?: string | null;
    courier_consignment_id?: string | null;
    courier_created_at?: string | null;
    courier_updated_at?: string | null;
  };
  onPrintLabel: () => void;
}

export function OrderCourierSection({
  order,
  onPrintLabel,
}: OrderCourierSectionProps) {
  const { data: settings } = useCourierSettings("steadfast");
  const createParcel = useCreateCourierParcel();
  const trackStatus = useTrackCourierStatus();

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isRecreate, setIsRecreate] = useState(false);

  const hasParcel = !!order.courier_consignment_id;
  const isCOD = order.payment_method === "cod";
  const isDineInReservation =
    order.shipping_method === "Dine-in reservation";

  const getCourierStatusBadge = (status: string | null | undefined) => {
    switch (status) {
      case "created":
        return (
          <Badge variant="secondary" className="border-0 bg-brand-forest/10 text-brand-forest">
            Created
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary" className="border-0 bg-brand-gold/25 text-brand-forest">
            Pending
          </Badge>
        );
      case "in_transit":
        return (
          <Badge variant="secondary" className="border-0 bg-brand-cream-soft text-brand-muted">
            In Transit
          </Badge>
        );
      case "delivered":
        return (
          <Badge variant="secondary" className="border-0 bg-brand-forest text-white">
            Delivered
          </Badge>
        );
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Not Created</Badge>;
    }
  };

  const handleCreateParcel = async () => {
    const fullAddress = `${order.shipping_address}, ${order.shipping_city}`;

    // Generate items summary to append to courier note so it is printed on the physical shipping slip
    const itemsSummary =
      (order as any).order_items
        ?.map((item: any) => {
          const variants = item.variant_info && typeof item.variant_info === "object"
            ? ` (${Object.entries(item.variant_info)
                .filter(([_, v]) => v != null && v !== "")
                .map(([k, v]) => `${k}: ${v}`)
                .join(", ")})`
            : "";
          return `${item.product_name}${variants} x${item.quantity}`;
        })
        .join(", ") || "";

    const courierNote = [order.notes, itemsSummary ? `Items: ${itemsSummary}` : ""]
      .filter(Boolean)
      .join(" | ");

    await createParcel.mutateAsync({
      order_id: order.id,
      recipient_name: order.customer_name,
      recipient_phone: order.customer_phone,
      recipient_address: fullAddress,
      recipient_city: order.shipping_city,
      cod_amount: isCOD ? order.total : 0,
      invoice: order.order_number,
      note: courierNote || undefined,
    });

    setShowConfirmDialog(false);
  };

  const handleTrackStatus = async () => {
    if (!order.courier_consignment_id) return;

    await trackStatus.mutateAsync({
      consignment_id: order.courier_consignment_id,
      order_id: order.id,
    });
  };

  const openCreateDialog = (recreate: boolean) => {
    setIsRecreate(recreate);
    setShowConfirmDialog(true);
  };

  if (isDineInReservation) return null;

  if (!settings?.enabled) {
    return (
      <Card className="overflow-hidden rounded-2xl border-brand-forest/10 bg-white shadow-sm">
        <CardHeader className="border-b border-brand-forest/10">
          <CardTitle className="flex items-center gap-2 text-lg text-brand-forest">
            <Truck className="h-5 w-5 text-brand-gold-dark" />
            Courier
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-brand-cream/70 px-4 py-6 text-center text-brand-muted">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-brand-gold-dark/70" />
            <p className="font-medium text-brand-forest">Courier integration is not configured.</p>
            <p className="text-sm">
              Go to Settings → Courier to set up Steadfast.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden rounded-2xl border-brand-forest/10 bg-white shadow-sm">
        <CardHeader className="border-b border-brand-forest/10">
          <CardTitle className="flex items-center gap-2 text-lg text-brand-forest">
            <Truck className="h-5 w-5 text-brand-gold-dark" />
            Courier - Steadfast
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Row */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            {getCourierStatusBadge(order.courier_status)}
          </div>

          {/* Tracking Info */}
          {hasParcel && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Tracking ID
                </span>
                <span className="font-mono text-sm font-medium">
                  {order.courier_tracking_id || "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Consignment ID
                </span>
                <span className="font-mono text-sm">
                  {order.courier_consignment_id}
                </span>
              </div>
              {order.courier_updated_at && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Last Updated
                  </span>
                  <span className="text-sm flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {format(
                      new Date(order.courier_updated_at),
                      "dd MMM, hh:mm a",
                    )}
                  </span>
                </div>
              )}
            </>
          )}

          {/* COD Info */}
          <div className="flex items-center justify-between rounded-xl bg-brand-cream/75 px-3 py-3">
            <span className="text-sm font-medium text-brand-forest">COD Amount</span>
            <span
              className="font-bold text-brand-forest"
            >
              {isCOD ? `৳${order.total.toFixed(2)}` : "Prepaid (৳0)"}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-2">
            {!hasParcel ? (
              <Button
                onClick={() => openCreateDialog(false)}
                disabled={createParcel.isPending}
                className="flex-1 rounded-xl bg-brand-forest text-brand-gold-light hover:bg-brand-forest-soft"
              >
                {createParcel.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Package className="h-4 w-4 mr-2" />
                )}
                Create Parcel
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handleTrackStatus}
                  disabled={trackStatus.isPending}
                >
                  {trackStatus.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4 mr-2" />
                  )}
                  Refresh Status
                </Button>
                <Button variant="outline" onClick={onPrintLabel}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print Label
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openCreateDialog(true)}
                  disabled={createParcel.isPending}
                  className="text-muted-foreground"
                >
                  Recreate Parcel
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isRecreate ? "Recreate Parcel?" : "Create Courier Parcel"}
            </DialogTitle>
            <DialogDescription>
              {isRecreate
                ? "This will create a new parcel in Steadfast. The old parcel will not be cancelled automatically."
                : "This will create a parcel in Steadfast for delivery."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Order</span>
              <span className="font-medium">{order.order_number}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Recipient</span>
              <span>{order.customer_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Phone</span>
              <span className="font-mono">{order.customer_phone}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Address</span>
              <span className="text-right max-w-[200px]">
                {order.shipping_address}, {order.shipping_city}
              </span>
            </div>
            <div className="flex justify-between text-sm border-t pt-3">
              <span className="text-muted-foreground">COD Amount</span>
              <span
                className="font-bold text-brand-forest"
              >
                {isCOD ? `৳${order.total.toFixed(2)}` : "৳0 (Prepaid)"}
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateParcel}
              disabled={createParcel.isPending}
            className="rounded-xl bg-brand-forest text-brand-gold-light hover:bg-brand-forest-soft"
            >
              {createParcel.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Confirm & Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
