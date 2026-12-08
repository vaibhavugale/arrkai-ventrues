import type { Metadata } from "next";
import { HomeProductsView } from "@/components/pages/home/HomeProductsView";

export const metadata: Metadata = {
  title: "Explore Products",
};

export default function HomePage() {
  return <HomeProductsView />;
}
