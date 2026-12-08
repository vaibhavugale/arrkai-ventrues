import { Suspense } from "react";
import { ProductDetailView } from "@/components/pages/products/ProductDetailView";

export default function ProductDetailPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailView />
    </Suspense>
  );
}

