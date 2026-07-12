/**
 * NYSE holiday dates from the official NYSE Holidays & Trading Hours calendar.
 * Source: https://www.nyse.com/trade/hours-calendars
 * Refresh this list annually when NYSE publishes the next calendar year.
 */
export const NYSE_HOLIDAYS = new Set([
  "2025-01-01","2025-01-20","2025-02-17","2025-04-18","2025-05-26","2025-06-19","2025-07-04","2025-09-01","2025-11-27","2025-12-25",
  "2026-01-01","2026-01-19","2026-02-16","2026-04-03","2026-05-25","2026-06-19","2026-07-03","2026-09-07","2026-11-26","2026-12-25",
  "2027-01-01","2027-01-18","2027-02-15","2027-03-26","2027-05-31","2027-06-18","2027-07-05","2027-09-06","2027-11-25","2027-12-24",
  "2028-01-17","2028-02-21","2028-04-14","2028-05-29","2028-06-19","2028-07-04","2028-09-04","2028-11-23","2028-12-25",
]);

/** Official 1:00 PM Eastern core-session closes published by NYSE. */
export const NYSE_EARLY_CLOSES = new Set([
  "2025-07-03","2025-11-28","2025-12-24",
  "2026-11-27","2026-12-24",
  "2027-11-26","2027-12-24",
  "2028-07-03","2028-11-24",
]);

const parts = (date: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year:"numeric", month:"2-digit", day:"2-digit", weekday:"short", hour:"2-digit", minute:"2-digit", hourCycle:"h23" }).formatToParts(date).map(item => [item.type, item.value]));
export function easternMarketDate(date = new Date()) { const p = parts(date); return `${p.year}-${p.month}-${p.day}`; }
export function isNyseTradingDay(date = new Date()) { const p = parts(date); const key = `${p.year}-${p.month}-${p.day}`; return p.weekday !== "Sat" && p.weekday !== "Sun" && !NYSE_HOLIDAYS.has(key); }
export function marketCloseHour(date = new Date()) { return NYSE_EARLY_CLOSES.has(easternMarketDate(date)) ? 13 : 16; }
export function isMarketClosed(date = new Date()) { const p = parts(date); const close = marketCloseHour(date); return isNyseTradingDay(date) && (Number(p.hour) > close || (Number(p.hour) === close && Number(p.minute) >= 0)); }
export function isScheduledWindow(date = new Date()) { const p = parts(date); const minutes=Number(p.hour)*60+Number(p.minute); return isMarketClosed(date) && minutes >= 16*60+20 && minutes <= 17*60+20; }
export function nextTradingDay(date = new Date()) { const cursor = new Date(date); do cursor.setUTCDate(cursor.getUTCDate()+1); while (!isNyseTradingDay(cursor)); return cursor; }
export function reportCadence(date = new Date()) { const p = parts(date); const next = parts(nextTradingDay(date)); return { daily:true, weekly:p.weekday === "Fri", monthly:p.month !== next.month }; }
