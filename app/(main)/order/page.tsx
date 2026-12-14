import OrderPage from "@/components/main/Order";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order",
  description: "Place your order.",
};

export default function page() {
  return <OrderPage />;
}
