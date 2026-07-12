# Automated Daily Investment Intelligence

## Schedule

The workflow targets **4:30 PM America/New_York on every NYSE trading day**.

Two UTC triggers are intentionally configured—20:30 and 21:30 UTC—because Eastern Time changes between daylight and standard time. The application accepts only the trigger that resolves to the 4:20–5:20 PM Eastern window, allowing for normal GitHub Actions scheduling delays while rejecting the duplicate 3:30/5:30 PM trigger. It then checks weekends and the official NYSE holiday calendar before starting any work.

NYSE source: [Holidays & Trading Hours](https://www.nyse.com/trade/hours-calendars). Holiday dates currently cover 2025–2028 in `app/lib/scheduler/nyseCalendar.ts`. Update the list when NYSE publishes another year.

Manual Admin runs bypass the trading-day and time gate but remain authenticated and are recorded as manual executions.

## Daily workflow

Each accepted execution:

1. Creates an idempotent update-run record.
2. Downloads cross-asset market data and AI-company prices.
3. Downloads ranked news, FDA records, clinical trials, macro data, and the earnings calendar.
4. Writes normalized observations to D1 without deleting prior history.
5. Generates market, macro, AI, and biotechnology analysis.
6. Produces company-level fundamental, technical, valuation, catalyst, risk, and thesis summaries.
7. Produces ranked opportunities, risks, catalysts, buy/watch/avoid research labels, confidence, and bull/bear probabilities.
8. Creates an immutable daily report; Friday also creates a weekly report, and the last NYSE trading day of the month creates a monthly report.
9. Stores Markdown and HTML in D1 and writes Markdown, HTML, and PDF artifacts to R2.
10. Optionally emails each report through Resend.
11. Records provider status, warnings, completion time, and metadata.

If a provider fails, requests are retried with exponential backoff. A stale cached response is used when available, the failure is logged, and remaining providers continue.

## Environment variables

Set all values in the deployment platform, not in source control.

| Variable | Purpose |
| --- | --- |
| `SCHEDULER_SECRET` | Bearer token for GitHub Actions and server cron |
| `CRON_SECRET` | Bearer token supplied by Vercel Cron |
| `ADMIN_TOKEN` | Authenticates Admin Dashboard operations and report downloads |
| `SITE_BYPASS_TOKEN` | Allows identity-less schedulers through a private Sites sign-in gate |
| `OPENAI_API_KEY` | Enables server-side AI analysis |
| `OPENAI_MODEL` | Model override; defaults to `gpt-5.4-mini` |
| `RESEND_API_KEY` | Enables report email delivery |
| `REPORT_EMAIL_TO` | Comma-separated report recipients |
| `REPORT_EMAIL_FROM` | Verified sender identity |
| `FRED_API_KEY` | Enables official FRED macro data |
| Other Phase 2 variables | See `.env.example` |

The OpenAI key is sent only from the server to the Responses API. The implementation requests strict structured output and falls back to deterministic provider-backed analysis if the API is missing or fails. No AI output is presented as personalized advice.

## GitHub Actions setup

The workflow is `.github/workflows/daily-intelligence.yml`.

In **Repository → Settings → Secrets and variables → Actions**, create:

- `DASHBOARD_URL`: deployment origin without a trailing slash
- `SCHEDULER_SECRET`: the same value configured on the server
- `SITE_BYPASS_TOKEN`: the Sites API bypass credential for private deployments

Enable Actions. The workflow runs twice on weekdays for DST coverage; the server rejects the nonmatching trigger and all nontrading days. Use **Run workflow** with `test` for an immediate deterministic storage/report test that skips paid AI and email calls, or `full` for the complete configured pipeline. Manual runs bypass the market-time gate and remain authenticated and logged.

## Vercel Cron setup

`vercel.json` includes both DST-safe schedules.

1. Deploy the project to Vercel.
2. Add `CRON_SECRET` in Project Settings → Environment Variables.
3. Add the remaining server-side provider variables.
4. Confirm both cron jobs appear under Project Settings → Cron Jobs.

Vercel sends `CRON_SECRET` as an Authorization Bearer token. The endpoint supports the GET request used by Vercel Cron.

## Server cron setup

Make `scripts/run-daily-intelligence.sh` executable and install two weekday cron entries:

```cron
30 20 * * 1-5 DASHBOARD_URL=https://your-host SCHEDULER_SECRET=replace-me /absolute/path/scripts/run-daily-intelligence.sh
30 21 * * 1-5 DASHBOARD_URL=https://your-host SCHEDULER_SECRET=replace-me /absolute/path/scripts/run-daily-intelligence.sh
```

Use a secure secrets file or scheduler secret store instead of putting a real token directly in a world-readable crontab. Add `SITE_BYPASS_TOKEN` to that secure environment only when the deployment uses the private Sites access gate.

## Cloudflare/Sites scheduled handler

The Worker exposes a `scheduled` handler that applies the same Eastern-time and NYSE gate before invoking the workflow. Configure both weekday cron expressions (`30 20 * * 1-5` and `30 21 * * 1-5`) in the Cloudflare control plane if scheduled triggers are available for the deployment.

## Admin Dashboard

Open **Admin** in the site navigation and enter `ADMIN_TOKEN`. The page provides:

- Scheduler time, timezone, calendar, and status
- Database counts and health
- Complete update history
- Warning and error history
- Manual refresh
- HTML, PDF, and Markdown report downloads

The browser does not store the token. Reloading the page clears it.

## Operations checklist

1. Confirm `/api/health` reports the desired providers as live.
2. Run a manual update from Admin.
3. Confirm a new update run and report appear without replacing earlier records.
4. Download all three report formats.
5. Confirm email delivery if configured.
6. Trigger the chosen scheduler once and confirm the run is either completed or correctly skipped by the NYSE gate.
7. Review provider warnings and rotate all secrets periodically.
