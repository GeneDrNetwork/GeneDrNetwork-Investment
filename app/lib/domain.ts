export type ProviderState = "live" | "degraded" | "missing-key" | "error";

export interface ProviderStatus {
  provider: string;
  state: ProviderState;
  message: string;
  updatedAt: string;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  price: number | null;
  dailyPercent: number | null;
  weeklyPercent: number | null;
  monthlyPercent: number | null;
  ytdPercent: number | null;
  high52Week: number | null;
  low52Week: number | null;
  volume: number | null;
  currency: string;
  asOf: string;
  source: string;
}

export interface CompanyIntelligence extends MarketQuote {
  sector: string;
  marketCap: number | null;
  forwardPE: number | null;
  revenueGrowth: number | null;
  epsGrowth: number | null;
  institutionalOwnership: number | null;
  catalyst: string;
  analystSentiment: string;
  technicalTrend: string;
  riskScore: number;
  summary: string;
}

export interface NewsItem {
  id: string;
  category: "breaking" | "market" | "ai" | "biotech" | "healthcare" | "macro";
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  importance: number;
  symbols: string[];
}

export interface MacroIndicator {
  id: string;
  name: string;
  value: number | null;
  unit: string;
  date: string;
  change: number | null;
  source: string;
}

export interface Catalyst {
  id: string;
  symbol: string;
  type: string;
  title: string;
  date: string | null;
  status: string;
  source: string;
  url?: string;
}

export interface DashboardPayload {
  market: MarketQuote[];
  aiCompanies: CompanyIntelligence[];
  macro: MacroIndicator[];
  biotechCatalysts: Catalyst[];
  news: NewsItem[];
  breadth: { advancing: number | null; declining: number | null; ratio: number | null };
  providers: ProviderStatus[];
  refreshedAt: string;
  automation?: {
    latestStatus: string | null;
    lastSuccessfulAt: string | null;
    latestError: string | null;
    warningCount: number;
  };
}
