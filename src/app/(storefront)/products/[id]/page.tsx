import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetailView } from "@/components/pages/products/ProductDetailView";

export const metadata: Metadata = {
  title: "Product Details",
};

export default function ProductDetailPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailView />
    </Suspense>
  );
}
