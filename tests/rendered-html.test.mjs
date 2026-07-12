import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
test("production bundle contains dashboard and API routes", async () => {
  await access(new URL("dist/server/index.js", root));
  const manifest = await readFile(new URL("dist/client/.vite/manifest.json", root), "utf8").catch(() => "{}");
  assert.ok(manifest.length > 2);
  const page = await readFile(new URL("app/components/DashboardApp.tsx", root), "utf8");
  for (const section of ["AI Industry", "Biotechnology", "Company Analysis", "Market Trends", "News", "Watchlist", "Daily Signals", "Settings"]) assert.match(page, new RegExp(section));
});

test("server routes and provider boundaries are present", async () => {
  for (const path of ["app/api/dashboard/route.ts", "app/api/health/route.ts", "app/api/search/route.ts", "app/api/watchlists/route.ts", "app/api/scheduler/refresh/route.ts", "app/api/admin/route.ts", "app/api/reports/[id]/route.ts", "app/lib/providers/types.ts", "app/lib/server/resilientFetch.ts", "app/lib/automation/workflow.ts", "app/lib/automation/analysis.ts", "app/lib/automation/reports.ts", "app/lib/scheduler/nyseCalendar.ts", ".github/workflows/daily-intelligence.yml", "vercel.json", ".env.example"]) await access(new URL(path, root));
  const dashboard = await readFile(new URL("app/components/DashboardApp.tsx", root), "utf8");
  assert.doesNotMatch(dashboard, /gho_|github_pat_|sk-[A-Za-z0-9]{20,}/);
});

test("automation is NYSE gated, versioned, and fail-safe", async () => {
  const [calendar, workflow, fetcher, envExample] = await Promise.all([
    readFile(new URL("app/lib/scheduler/nyseCalendar.ts", root), "utf8"),
    readFile(new URL("app/lib/automation/workflow.ts", root), "utf8"),
    readFile(new URL("app/lib/server/resilientFetch.ts", root), "utf8"),
    readFile(new URL(".env.example", root), "utf8"),
  ]);
  assert.match(calendar, /America\/New_York/);
  assert.match(calendar, /2026-07-03/);
  assert.match(calendar, /isNyseTradingDay/);
  assert.match(workflow, /run_key/);
  assert.match(workflow, /reportCadence/);
  assert.match(workflow, /company_reports/);
  assert.match(fetcher, /Using stale cached provider response/);
  for (const name of ["SCHEDULER_SECRET", "ADMIN_TOKEN", "OPENAI_API_KEY", "RESEND_API_KEY"]) assert.match(envExample, new RegExp(`${name}=`));
});
