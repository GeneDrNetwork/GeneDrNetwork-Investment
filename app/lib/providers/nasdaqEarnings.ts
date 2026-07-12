import { resilientJson } from "../server/resilientFetch";

export type EarningsEvent = { symbol:string; companyName:string; date:string; time:string; fiscalQuarter:string; epsForecast:number|null; revenueForecast:number|null; source:string };
type NasdaqResponse = { data?: { rows?: Array<{ symbol?:string; name?:string; time?:string; fiscalQuarterEnding?:string; epsForecast?:string; marketCap?:string }> } };
export async function getEarningsCalendar(date: string): Promise<EarningsEvent[]> {
  try {
    const body = await resilientJson<NasdaqResponse>(`https://api.nasdaq.com/api/calendar/earnings?date=${date}`, { cacheKey:`nasdaq-earnings:${date}`, ttlMs:3_600_000, headers:{ origin:"https://www.nasdaq.com", referer:"https://www.nasdaq.com/market-activity/earnings" } });
    return (body.data?.rows ?? []).flatMap(row => row.symbol ? [{ symbol:row.symbol, companyName:row.name ?? row.symbol, date, time:row.time ?? "unspecified", fiscalQuarter:row.fiscalQuarterEnding ?? "", epsForecast:Number.isFinite(Number(row.epsForecast)) ? Number(row.epsForecast) : null, revenueForecast:null, source:"Nasdaq" }] : []);
  } catch (error) { console.error("Earnings provider failed", error); return []; }
}
