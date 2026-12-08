"use client";

import { useEffect, useState } from "react";

function formatRemainingTime(
  endTimeIso: string | null | undefined,
  nowMs: number,
): string {
  if (!endTimeIso) return "—";
  const diff = new Date(endTimeIso).getTime() - nowMs;
  if (Number.isNaN(diff)) return "—";
  if (diff <= 0) return "Ended";

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m ${secs}s`;
  return `${mins}m ${secs}s`;
}

/**
 * Live 1-second countdown formatter for an ISO-8601 end timestamp.
 */
export function useCountdown(
  endTimeIso: string | null | undefined,
  enabled: boolean,
): string {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [enabled]);

  return formatRemainingTime(endTimeIso, nowMs);
}

