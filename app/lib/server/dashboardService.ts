import type { DashboardPayload, ProviderStatus } from "../domain";
import { ClinicalTrialsGovProvider } from "../providers/clinicalTrials";
import { FredProvider } from "../providers/fred";
import { OpenFdaProvider } from "../providers/openFda";
import { PublicGoogleSheetsProvider } from "../providers/googleSheets";
import { YahooMarketProvider } from "../providers/yahooMarket";
import { YahooNewsProvider } from "../providers/yahooNews";

export async function getDashboardData(): Promise<DashboardPayload> {
  const market = new YahooMarketProvider();
  const macro = new FredProvider();
  const news = new YahooNewsProvider();
  const trials = new ClinicalTrialsGovProvider();
  const fda = new OpenFdaProvider();
  const sheets = new PublicGoogleSheetsProvider();

  const [quotesResult, companiesResult, macroResult, newsResult, trialsResult, fdaResult] = await Promise.allSettled([
    market.getQuotes(), market.getCompanies(), macro.getIndicators(), news.getNews(), trials.getTrials(), fda.getEvents(),
  ]);
  const value = <T,>(result: PromiseSettledResult<T>, fallback: T) => result.status === "fulfilled" ? result.value : fallback;
  const quotes = value(quotesResult, []);
  const breadthUniverse = value(companiesResult, []);
  const advancing = breadthUniverse.filter(company => (company.dailyPercent ?? 0) > 0).length;
  const declining = breadthUniverse.filter(company => (company.dailyPercent ?? 0) < 0).length;
  const providers: ProviderStatus[] = [market.status(), macro.status(), news.status(), trials.status(), fda.status(), sheets.status()];
  return {
    market: quotes, aiCompanies: breadthUniverse, macro: value(macroResult, []), biotechCatalysts: [...value(trialsResult, []), ...value(fdaResult, [])].sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 60), news: value(newsResult, []),
    breadth: { advancing, declining, ratio: declining ? advancing / declining : null }, providers, refreshedAt: new Date().toISOString(),
  };
}
