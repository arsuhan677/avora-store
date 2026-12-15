import { Suspense } from "react";
import ShopPage from "@/components/main/Shop";

export default function Page() {
  return (
    <Suspense>
      <ShopPage />
    </Suspense>
  );
}
