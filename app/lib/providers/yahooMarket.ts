import { AI_COMPANIES, MARKET_SYMBOLS } from "../config";
import type { CompanyIntelligence, MarketQuote, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { MarketDataProvider } from "./types";

type ChartResponse = { chart: { result?: Array<{ meta: Record<string, number | string>; timestamp?: number[]; indicators: { quote?: Array<{ close?: Array<number | null>; volume?: Array<number | null> }> } }> } };

function percent(current: number | null, previous: number | null) { return current && previous ? ((current - previous) / previous) * 100 : null; }
function nearest(values: Array<number | null>, offset: number) { return values[Math.max(0, values.length - 1 - offset)] ?? null; }

async function chart(symbol: string, name: string): Promise<MarketQuote> {
  const encoded = encodeURIComponent(symbol);
  const body = await resilientJson<ChartResponse>(`https://query1.finance.yahoo.com/v8/finance/chart/${encoded}?range=1y&interval=1d`, { ttlMs: 60_000 });
  const result = body.chart.result?.[0];
  if (!result) throw new Error(`No chart data for ${symbol}`);
  const closes = (result.indicators.quote?.[0]?.close ?? []).filter((v): v is number => typeof v === "number");
  const volumes = result.indicators.quote?.[0]?.volume ?? [];
  const current = closes.at(-1) ?? null;
  const yearStart = closes[Math.max(0, closes.length - 252)] ?? closes[0] ?? null;
  return {
    symbol, name, price: current,
    dailyPercent: percent(current, nearest(closes, 1)), weeklyPercent: percent(current, nearest(closes, 5)),
    monthlyPercent: percent(current, nearest(closes, 21)), ytdPercent: percent(current, yearStart),
    high52Week: typeof result.meta.fiftyTwoWeekHigh === "number" ? result.meta.fiftyTwoWeekHigh : Math.max(...closes),
    low52Week: typeof result.meta.fiftyTwoWeekLow === "number" ? result.meta.fiftyTwoWeekLow : Math.min(...closes),
    volume: volumes.at(-1) ?? null, currency: String(result.meta.currency ?? "USD"), asOf: new Date().toISOString(), source: "Yahoo Finance",
  };
}

export class YahooMarketProvider implements MarketDataProvider {
  name = "Yahoo Finance";
  private lastState: ProviderStatus = { provider: this.name, state: "degraded", message: "Not checked", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getQuotes() {
    const settled = await Promise.allSettled(MARKET_SYMBOLS.map(item => chart(item.symbol, item.name)));
    const quotes = settled.flatMap(item => item.status === "fulfilled" ? [item.value] : []);
    this.lastState = { provider: this.name, state: quotes.length ? (quotes.length === MARKET_SYMBOLS.length ? "live" : "degraded") : "error", message: `${quotes.length}/${MARKET_SYMBOLS.length} instruments available`, updatedAt: new Date().toISOString() };
    return quotes;
  }
  async getCompanies(): Promise<CompanyIntelligence[]> {
    const settled = await Promise.allSettled(AI_COMPANIES.map(async ([symbol, name, sector, catalyst]) => {
      const quote = await chart(symbol, name);
      const momentum = quote.monthlyPercent ?? 0;
      return { ...quote, sector, marketCap: null, forwardPE: null, revenueGrowth: null, epsGrowth: null, institutionalOwnership: null, catalyst, analystSentiment: "Data key required", technicalTrend: momentum > 5 ? "Leadership" : momentum < -5 ? "Weakening" : "Neutral", riskScore: Math.max(20, Math.min(90, Math.round(50 + Math.abs(momentum)))), summary: `${name} is monitored for ${catalyst.toLowerCase()}. Live price trend is ${momentum > 0 ? "constructive" : "under pressure"}; premium fundamentals and analyst fields require the optional market fundamentals provider.` };
    }));
    return settled.flatMap(item => item.status === "fulfilled" ? [item.value] : []);
  }
}
