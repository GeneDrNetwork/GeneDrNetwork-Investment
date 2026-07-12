import { MACRO_SERIES } from "../config";
import type { MacroIndicator, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { MacroProvider } from "./types";

type FredResponse = { observations?: Array<{ date: string; value: string }> };
export class FredProvider implements MacroProvider {
  name = "Federal Reserve Economic Data";
  private lastState: ProviderStatus = { provider: this.name, state: process.env.FRED_API_KEY ? "degraded" : "missing-key", message: process.env.FRED_API_KEY ? "Not checked" : "FRED_API_KEY is not configured", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getIndicators(): Promise<MacroIndicator[]> {
    const key = process.env.FRED_API_KEY;
    if (!key) return [];
    const settled = await Promise.allSettled(MACRO_SERIES.map(async ([id, name, unit]) => {
      const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${id}&api_key=${encodeURIComponent(key)}&file_type=json&sort_order=desc&limit=2`;
      const body = await resilientJson<FredResponse>(url, { cacheKey: `fred:${id}`, ttlMs: 3_600_000 });
      const rows = body.observations ?? [];
      const current = Number(rows[0]?.value);
      const previous = Number(rows[1]?.value);
      return { id, name, value: Number.isFinite(current) ? current : null, unit, date: rows[0]?.date ?? "", change: Number.isFinite(current - previous) ? current - previous : null, source: "FRED" };
    }));
    const indicators = settled.flatMap(item => item.status === "fulfilled" ? [item.value] : []);
    this.lastState = { provider: this.name, state: indicators.length ? (indicators.length === MACRO_SERIES.length ? "live" : "degraded") : "error", message: `${indicators.length}/${MACRO_SERIES.length} indicators available`, updatedAt: new Date().toISOString() };
    return indicators;
  }
}
