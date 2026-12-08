import type { Metadata } from "next";
import { MyWinsView } from "@/components/pages/buyer/MyWinsView";

export const metadata: Metadata = {
  title: "My Won Auctions",
};

export default function MyWinsPage() {
  return <MyWinsView />;
}
