import type { ProviderStatus } from "../domain";
import type { GoogleSheetsProvider } from "./types";

export class PublicGoogleSheetsProvider implements GoogleSheetsProvider {
  name = "Google Sheets";
  private lastState: ProviderStatus = { provider: this.name, state: process.env.GOOGLE_SHEET_URL ? "degraded" : "missing-key", message: process.env.GOOGLE_SHEET_URL ? "Configured; not checked" : "GOOGLE_SHEET_URL is not configured", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getRows(sheet = "") {
    const url = process.env.GOOGLE_SHEET_URL;
    if (!url) return [];
    const match = url.match(/\/spreadsheets\/d\/([^/]+)/);
    if (!match) throw new Error("GOOGLE_SHEET_URL is invalid");
    const endpoint = `https://docs.google.com/spreadsheets/d/${match[1]}/gviz/tq?tqx=out:json${sheet ? `&sheet=${encodeURIComponent(sheet)}` : ""}`;
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(8_000) });
    const raw = await response.text();
    const body = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    const headers: string[] = body.table.cols.map((c: { label?: string }, i: number) => c.label || `column_${i + 1}`);
    const rows = body.table.rows.map((row: { c: Array<{ v?: unknown } | null> }) => Object.fromEntries(headers.map((header, i) => [header, row.c[i]?.v ?? null])));
    this.lastState = { provider: this.name, state: "live", message: `${rows.length} rows loaded`, updatedAt: new Date().toISOString() };
    return rows;
  }
}
