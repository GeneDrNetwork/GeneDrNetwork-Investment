import type { Catalyst, CompanyIntelligence, MacroIndicator, MarketQuote, NewsItem, ProviderStatus } from "../domain";

export interface MarketDataProvider { name: string; getQuotes(): Promise<MarketQuote[]>; getCompanies(): Promise<CompanyIntelligence[]>; status(): ProviderStatus; }
export interface NewsProvider { name: string; getNews(): Promise<NewsItem[]>; status(): ProviderStatus; }
export interface MacroProvider { name: string; getIndicators(): Promise<MacroIndicator[]>; status(): ProviderStatus; }
export interface FDAProvider { name: string; getEvents(): Promise<Catalyst[]>; status(): ProviderStatus; }
export interface ClinicalTrialProvider { name: string; getTrials(): Promise<Catalyst[]>; status(): ProviderStatus; }
export interface AIIndustryProvider { name: string; getCompanies(): Promise<CompanyIntelligence[]>; status(): ProviderStatus; }
export interface GoogleSheetsProvider { name: string; getRows(sheet?: string): Promise<Record<string, unknown>[]>; status(): ProviderStatus; }
