"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardPayload } from "../lib/domain";

export function useDashboardData(refreshMs = 300_000) {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard", { cache: "no-store" });
      if (!response.ok) throw new Error(`Live data request failed (${response.status})`);
      setData(await response.json()); setError(null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Live data unavailable"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); const timer = window.setInterval(refresh, refreshMs); return () => window.clearInterval(timer); }, [refresh, refreshMs]);
  return { data, error, loading, refresh };
}
