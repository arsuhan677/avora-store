import CoffeeMenuPage from "@/components/main/CoffeeMenuPage";
import { Suspense } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse our menu.",
};

export default function page() {
  return (
    <Suspense fallback={<div className="p-8 text-center pt-28">Loading...</div>}>
      <CoffeeMenuPage />
    </Suspense>
  );
}
