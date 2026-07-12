import type { NewsItem, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { NewsProvider } from "./types";

type GdeltResponse = { articles?: Array<{ title?: string; url?: string; domain?: string; seendate?: string }> };
const queries = [
  ["ai", "(artificial intelligence OR semiconductor OR data center) sourcecountry:US"],
  ["biotech", "(biotechnology OR FDA OR clinical trial) sourcecountry:US"],
  ["macro", "(Federal Reserve OR inflation OR treasury yields) sourcecountry:US"],
] as const;

function compact(text: string) { return text.replace(/\s+/g, " ").trim(); }
function dedupe(items: NewsItem[]) {
  const seen = new Set<string>();
  return items.filter(item => { const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 90); if (seen.has(key)) return false; seen.add(key); return true; });
}

export class GdeltNewsProvider implements NewsProvider {
  name = "GDELT";
  private lastState: ProviderStatus = { provider: this.name, state: "degraded", message: "Not checked", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getNews(): Promise<NewsItem[]> {
    const settled = await Promise.allSettled(queries.map(async ([category, query]) => {
      const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=15&format=json&sort=hybridrel`;
      const body = await resilientJson<GdeltResponse>(url, { cacheKey: `gdelt:${category}`, ttlMs: 300_000 });
      return (body.articles ?? []).map((article, index): NewsItem => ({ id: `${category}-${index}-${article.seendate ?? ""}`, category, title: compact(article.title ?? "Untitled report"), summary: compact(article.title ?? "").slice(0, 180), source: article.domain ?? "News source", url: article.url ?? "", publishedAt: article.seendate ? new Date(article.seendate.replace(" ", "T") + "Z").toISOString() : new Date().toISOString(), importance: Math.max(40, 90 - index * 3), symbols: [] }));
    }));
    const items = dedupe(settled.flatMap(item => item.status === "fulfilled" ? item.value : [])).sort((a, b) => b.importance - a.importance).slice(0, 30);
    this.lastState = { provider: this.name, state: items.length ? "live" : "error", message: `${items.length} deduplicated stories`, updatedAt: new Date().toISOString() };
    return items;
  }
}
