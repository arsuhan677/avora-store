"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useProduct } from "@/hooks/useShopData";
import { useCreateOrder } from "@/hooks/useOrders";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

function OrderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get("productId") || "";
  const { data: product, isLoading } = useProduct(productId);
  const createOrder = useCreateOrder();
  const { user } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    notes: "",
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({ ...prev, fullName: user.user_metadata?.full_name || prev.fullName }));
    }
  }, [user]);

  if (isLoading) return <div className="p-10 text-center">Loading...</div>;
  if (!product) return <div className="p-10 text-center">Product not found.</div>;

  const unitPrice = product.sale_price && product.sale_price < product.price ? product.sale_price : product.price;
  const subtotal = unitPrice * quantity;
  const imageUrl = (Array.isArray(product.images) && product.images[0]) || "/placeholder.png";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || createOrder.isPending) return;
    if (!form.fullName || !form.phone || !form.address) {
      toast.error("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
    try {
      const orderResult = await createOrder.mutateAsync({
        order: {
          order_number: orderNumber,
          user_id: user?.id || null,
          customer_name: form.fullName,
          customer_phone: form.phone,
          customer_email: null,
          shipping_address: form.address,
          shipping_city: "-",
          shipping_method: "Standard",
          shipping_cost: 0,
          payment_method: "cod",
          subtotal,
          total: subtotal,
          status: "pending",
          notes: form.notes || null,
          payment_method_id: null,
          payment_method_name: "Cash on Delivery",
          payment_status: "unpaid",
          paid_amount: 0,
          due_amount: subtotal,
          transaction_id: null,
          partial_rule_snapshot: null,
        },
        items: [
          {
            product_id: product.id,
            product_name: product.name,
            product_image: imageUrl,
            quantity,
            price: unitPrice,
            variant_id: null,
            variant_info: null,
          },
        ],
      });
      toast.success(`Order placed! Order ID: ${orderResult?.id || orderNumber}`);
      router.push(`/order-success?orderId=${orderNumber}`);
    } catch (err) {
      toast.error("Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-card border rounded-2xl p-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted">
            <Image src={imageUrl} alt={product.name} fill className="object-cover" />
          </div>
          <h2 className="text-2xl font-bold">{product.name}</h2>
          <p className="text-muted-foreground">{product.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold">৳{unitPrice}</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="p-2 border rounded-lg"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-bold">{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => q + 1)} className="p-2 border rounded-lg"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex justify-between font-bold text-lg border-t pt-4">
            <span>Subtotal</span>
            <span>৳{subtotal}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-card border rounded-2xl p-6 space-y-4">
          <h3 className="text-xl font-bold">Customer Details</h3>
          <Input placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <Input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <Textarea placeholder="Delivery Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <Textarea placeholder="Order Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-between font-bold text-lg border-t pt-4">
            <span>Total</span>
            <span>৳{subtotal}</span>
          </div>
          <Button type="submit" disabled={submitting || createOrder.isPending} className="w-full">
            <ShoppingCart className="h-4 w-4 mr-2" /> Place Order
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <OrderContent />
    </Suspense>
  );
}
