# Automatic Business-Day Update Setup

## Architecture

GitHub Actions is the primary scheduler. The workflow calls the protected refresh endpoint on the existing Sites deployment; the endpoint applies a second server-side NYSE calendar/time gate and runs the existing Phase 3 pipeline. D1 stores normalized observations, run history, warnings, company analyses, and report records. R2 stores immutable Markdown, HTML, and PDF report files.

- Workflow: `.github/workflows/daily-intelligence.yml`
- Endpoint: `POST /api/scheduler/refresh`
- Runner script: `scripts/run-daily-intelligence.sh`
- Calendar: `app/lib/scheduler/nyseCalendar.ts`
- Pipeline: `app/lib/automation/workflow.ts`

No changing dataset is committed to GitHub, and a scheduled data refresh does not require redeployment.

## Schedule and market calendar

Actions runs at both `20:30 UTC` and `21:30 UTC`, Monday through Friday. The server accepts only the invocation that falls between 4:20 and 5:20 PM in `America/New_York`, yielding one run at approximately 4:30 PM Eastern through daylight-saving changes while tolerating normal GitHub Actions scheduling delays. The duplicate UTC trigger resolves to either 3:30 or 5:30 PM and is rejected.

Weekends and full NYSE holidays are rejected. The maintained calendar covers 2025–2028 and includes observed holidays. Published 1:00 PM Eastern early closes are recorded separately; the 4:30 PM scheduled run is therefore always after the core session closes. Review the official [NYSE Holidays & Trading Hours](https://www.nyse.com/trade/hours-calendars) page annually and extend both sets before the final covered year expires.

## Required GitHub Actions secrets

Open **Repository → Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret | Required | Purpose |
| --- | --- | --- |
| `DASHBOARD_URL` | Yes | Sites origin, without a trailing slash |
| `SCHEDULER_SECRET` | Yes | Must exactly match the hosted server variable |
| `SITE_BYPASS_TOKEN` | Only while Sites access is private | Allows the identity-less scheduler through the Sites access gate |

Provider keys belong on the hosting platform, not in GitHub Actions, because the server performs provider calls. Relevant hosted variables are `FRED_API_KEY`, `OPENFDA_API_KEY`, `MARKET_DATA_API_KEY`, `NEWS_API_KEY`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `GOOGLE_SHEET_URL`, `GOOGLE_APPS_SCRIPT_URL`, `RESEND_API_KEY`, `REPORT_EMAIL_TO`, and `REPORT_EMAIL_FROM`.

Never paste secret values into workflow files, commits, issues, or logs.

## Manual verification

1. Open **Actions → Daily Investment Intelligence → Run workflow**.
2. Select `test` for the first run. Test mode exercises provider collection, D1 writes, R2 report storage, deterministic report generation, logs, and the Last Successful Update field while skipping OpenAI and email calls.
3. Inspect the `Run daily workflow` response. A successful response has `status: completed`, `testMode: true`, counts, warnings, and report IDs.
4. Open the website. Confirm **Last Successful Update** changed and review any provider warning shown there.
5. Open **Admin**, load status, and confirm the test run, provider logs, and report archive exist.
6. Run `full` only when you intentionally want configured AI analysis and report email delivery.

Manual runs use the authenticated `manual` trigger and may run outside market hours. Scheduled runs never bypass the NYSE/time gate.

## Providers and fallback behavior

- Yahoo Finance market/chart and news adapters: keyless real provider data.
- ClinicalTrials.gov and openFDA: keyless real provider data; `OPENFDA_API_KEY` optionally raises limits.
- Nasdaq earnings calendar: keyless real provider data.
- FRED: real data only when `FRED_API_KEY` is configured.
- Google Sheets: real published-sheet overrides only when `GOOGLE_SHEET_URL` is configured.
- Premium fundamentals and news: unavailable until their configured provider keys/adapters are present; no values are fabricated.
- AI analysis: OpenAI when configured; otherwise deterministic analysis based only on collected provider data.

Provider requests retry temporary failures with backoff and use stale in-memory responses when available. Independent providers continue after a failure. Provider status and warnings are saved with the run; previously stored observations and reports are not deleted.

## Logs and troubleshooting

- Actions logs: **Actions → Daily Investment Intelligence → workflow run → refresh**.
- Application logs and history: the website’s **Admin** section.
- Health check: `GET /api/health`.

If configuration validation fails, add the missing GitHub secret. A `401` means `SCHEDULER_SECRET` differs between GitHub and the hosted site. An access-gate response means `SITE_BYPASS_TOKEN` is absent or expired. A `skipped` scheduled response is expected for the duplicate DST trigger, weekends, holidays, or requests outside the accepted time window. Provider warnings are partial degradation; a failed run records its error without deleting prior successful data.

To change the run time, update both UTC cron entries and the accepted Eastern-time window in `isScheduledWindow`; keep two UTC entries if the intended time must remain fixed in Eastern Time.
