import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { StoreProvider } from "@/components/providers/StoreProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Explore Products",
    template: "%s",
  },
  description: "E-commerce storefront, live auctions, and management dashboard",
};

function AppShellFallback() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="rounded-2xl bg-surface border border-edge shadow-panel px-8 py-6">
        <p className="text-[13.5px] font-medium text-ink-muted">
          Checking session...
        </p>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-ink">
        <Suspense fallback={<AppShellFallback />}>
          <StoreProvider>{children}</StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
