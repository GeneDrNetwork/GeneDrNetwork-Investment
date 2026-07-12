import assert from "node:assert/strict";
import test from "node:test";
import {
  isMarketClosed,
  isNyseTradingDay,
  isScheduledWindow,
  marketCloseHour,
  reportCadence,
} from "../app/lib/scheduler/nyseCalendar.ts";

test("NYSE calendar excludes weekends and official holidays", () => {
  assert.equal(isNyseTradingDay(new Date("2026-07-03T20:30:00Z")), false);
  assert.equal(isNyseTradingDay(new Date("2026-07-04T20:30:00Z")), false);
  assert.equal(isNyseTradingDay(new Date("2026-07-06T20:30:00Z")), true);
});

test("DST-safe UTC triggers admit only 4:30 PM Eastern", () => {
  assert.equal(isScheduledWindow(new Date("2026-07-06T20:30:00Z")), true);
  assert.equal(isScheduledWindow(new Date("2026-07-06T21:30:00Z")), false);
  assert.equal(isScheduledWindow(new Date("2026-12-07T20:30:00Z")), false);
  assert.equal(isScheduledWindow(new Date("2026-12-07T21:30:00Z")), true);
  assert.equal(isScheduledWindow(new Date("2026-12-07T22:15:00Z")), true);
  assert.equal(isScheduledWindow(new Date("2026-12-07T22:30:00Z")), false);
});

test("early-closing sessions are recognized and the scheduled run remains after close", () => {
  const earlyClose = new Date("2026-11-27T18:00:00Z");
  assert.equal(marketCloseHour(earlyClose), 13);
  assert.equal(isMarketClosed(earlyClose), true);
  assert.equal(isScheduledWindow(new Date("2026-11-27T21:30:00Z")), true);
});

test("weekly and monthly reports use the NYSE calendar", () => {
  assert.deepEqual(reportCadence(new Date("2026-07-31T20:30:00Z")), { daily: true, weekly: true, monthly: true });
});
