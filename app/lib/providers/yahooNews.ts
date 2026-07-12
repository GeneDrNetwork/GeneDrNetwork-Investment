import type { NewsItem, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { NewsProvider } from "./types";

type SearchResponse = { news?: Array<{ uuid?: string; title?: string; publisher?: string; link?: string; providerPublishTime?: number; relatedTickers?: string[] }> };
const feeds = [["ai", "artificial intelligence semiconductor data center"], ["biotech", "biotechnology FDA clinical trials"], ["macro", "Federal Reserve inflation economy"], ["market", "stock market investing"]] as const;

export class YahooNewsProvider implements NewsProvider {
  name = "Yahoo Finance News";
  private lastState: ProviderStatus = { provider: this.name, state: "degraded", message: "Not checked", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getNews(): Promise<NewsItem[]> {
    const settled = await Promise.allSettled(feeds.map(async ([category, query]) => {
      const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=0&newsCount=12`;
      const body = await resilientJson<SearchResponse>(url, { cacheKey: `yahoo-news:${category}`, ttlMs: 300_000 });
      return (body.news ?? []).map((item, index): NewsItem => ({ id: item.uuid ?? `${category}-${index}`, category, title: item.title ?? "Market update", summary: item.title ?? "Market update", source: item.publisher ?? "Yahoo Finance", url: item.link ?? "", publishedAt: new Date((item.providerPublishTime ?? Date.now() / 1000) * 1000).toISOString(), importance: Math.max(45, 95 - index * 4), symbols: item.relatedTickers ?? [] }));
    }));
    const seen = new Set<string>();
    const items = settled.flatMap(result => result.status === "fulfilled" ? result.value : []).filter(item => { const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 100); if (seen.has(key)) return false; seen.add(key); return true; }).sort((a,b) => b.importance-a.importance).slice(0,40);
    this.lastState = { provider: this.name, state: items.length ? "live" : "error", message: `${items.length} deduplicated stories`, updatedAt: new Date().toISOString() };
    return items;
  }
}
