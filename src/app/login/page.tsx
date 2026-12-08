"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Card } from "@/components/ui";
import { useAppSelector } from "@/store/hooks";

export default function LoginPage() {
  const router = useRouter();
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isInitialized && user) {
      router.replace("/");
    }
  }, [isInitialized, user, router]);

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

  if (user) {
    return null;
  }

  return <AuthScreen />;
}

