export type SheetRecord = Record<string, string | number | boolean | null>;

/** Converts a public Google Sheet URL into the lightweight gviz JSON endpoint. */
export function toGoogleSheetJsonUrl(url: string, sheet = "") {
  const match = url.match(/\/spreadsheets\/d\/([^/]+)/);
  if (!match) throw new Error("Enter a valid public Google Sheets URL.");
  const gid = new URL(url).searchParams.get("gid") || "0";
  const query = sheet ? `sheet=${encodeURIComponent(sheet)}` : `gid=${gid}`;
  return `https://docs.google.com/spreadsheets/d/${match[1]}/gviz/tq?tqx=out:json&${query}`;
}

/** Reads a published Sheet without credentials. Falls back cleanly when no source is configured. */
export async function readPublicSheet(url: string, sheet = ""): Promise<SheetRecord[]> {
  if (!url) return [];
  const response = await fetch(toGoogleSheetJsonUrl(url, sheet), { cache: "no-store" });
  if (!response.ok) throw new Error(`Google Sheet request failed (${response.status}).`);
  const raw = await response.text();
  const json = JSON.parse(raw.slice(raw.indexOf("{") , raw.lastIndexOf("}") + 1));
  const headers: string[] = json.table.cols.map((c: { label?: string }, i: number) => c.label || `column_${i + 1}`);
  return json.table.rows.map((row: { c: Array<{ v?: string | number | boolean } | null> }) =>
    Object.fromEntries(headers.map((header, i) => [header, row.c[i]?.v ?? null]))
  );
}

// Future Apps Script integration can expose normalized JSON at this boundary.
export async function readAppsScriptEndpoint(endpoint: string): Promise<SheetRecord[]> {
  if (!endpoint) return [];
  const response = await fetch(endpoint, { cache: "no-store" });
  if (!response.ok) throw new Error(`Apps Script request failed (${response.status}).`);
  const body = await response.json();
  return Array.isArray(body) ? body : body.data ?? [];
}
