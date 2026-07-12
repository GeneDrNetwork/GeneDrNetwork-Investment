import type { CompanyIntelligence } from "./domain";

export type CompanyView = {
  ticker: string; name: string; sector: string; price: string; cap: string; trend: string; score: number; status: string; note: string; tone: "positive" | "warning" | "negative" | "neutral" | "blue";
  dailyPercent: number | null; weeklyPercent: number | null; monthlyPercent: number | null; ytdPercent: number | null; high52Week: number | null; low52Week: number | null; volume: number | null;
  forwardPE: number | null; revenueGrowth: number | null; epsGrowth: number | null; institutionalOwnership: number | null;
};

const money = (value: number | null) => value == null ? "—" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: value > 100 ? 2 : 4 }).format(value);
const compact = (value: number | null) => value == null ? "—" : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);

export function toCompanyView(company: CompanyIntelligence): CompanyView {
  const positive = (company.monthlyPercent ?? 0) >= 0;
  return { ticker: company.symbol, name: company.name, sector: company.sector, price: money(company.price), cap: compact(company.marketCap), trend: company.technicalTrend, score: 100 - company.riskScore, status: positive ? "Strong Watch" : "Watch Pullback", note: company.summary, tone: positive ? "positive" : "warning", dailyPercent: company.dailyPercent, weeklyPercent: company.weeklyPercent, monthlyPercent: company.monthlyPercent, ytdPercent: company.ytdPercent, high52Week: company.high52Week, low52Week: company.low52Week, volume: company.volume, forwardPE: company.forwardPE, revenueGrowth: company.revenueGrowth, epsGrowth: company.epsGrowth, institutionalOwnership: company.institutionalOwnership };
}

export const emptyCompany: CompanyView = { ticker: "—", name: "Select a company", sector: "Live intelligence", price: "—", cap: "—", trend: "Awaiting data", score: 0, status: "Loading", note: "Live company intelligence will appear when the market provider responds.", tone: "neutral", dailyPercent: null, weeklyPercent: null, monthlyPercent: null, ytdPercent: null, high52Week: null, low52Week: null, volume: null, forwardPE: null, revenueGrowth: null, epsGrowth: null, institutionalOwnership: null };
