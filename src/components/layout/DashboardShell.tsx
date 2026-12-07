"use client";

import type { ReactNode } from "react";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui";
import { useAppSelector } from "@/store/hooks";

/**
 * Auth-gated floating dual-card dashboard shell shared across all dashboard routes.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <Card variant="panel" className="px-8 py-6">
          <p className="text-[13.5px] font-medium text-ink-muted">
            Checking session...
          </p>
        </Card>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-canvas p-3 md:p-4 flex gap-3 md:gap-4">
      <Sidebar />
      <Card as="main" variant="panel" className="flex-1 min-w-0">
        {children}
      </Card>
    </div>
  );
}

