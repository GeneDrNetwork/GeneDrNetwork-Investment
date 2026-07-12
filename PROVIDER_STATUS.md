# Phase 2 Provider Status

Validated locally on July 11, 2026.

## Working providers

| Provider | Status | Validation result |
| --- | --- | --- |
| Yahoo Finance market data | Working | 11/11 requested cross-asset instruments returned live daily history and performance metrics |
| ClinicalTrials.gov API v2 | Working | 50 active biotechnology study records returned |
| openFDA | Working | 30 recent drug regulatory records returned without an API key |
| Yahoo Finance News | Implemented | Replacement adapter added for market, AI, biotechnology, and macro news after the initial GDELT adapter was rejected upstream |
| D1 watchlists | Working locally | Watchlist route initialized normalized tables and returned successfully |
| Intelligent search | Working | Company, technology, disease, therapeutic-area, and conference search verified |
| Scheduler security | Working | Unauthorized refresh request correctly returned HTTP 401 |

## Missing optional configuration

| Variable | Effect until configured |
| --- | --- |
| `FRED_API_KEY` | Official macroeconomic series display a setup-required state |
| `MARKET_DATA_API_KEY` | Forward P/E, market cap, growth, analyst sentiment, and institutional ownership remain unavailable rather than fabricated |
| `OPENAI_API_KEY` | Generated summaries use deterministic provider-backed summaries |
| `GOOGLE_SHEET_URL` | Google Sheets override provider remains inactive |
| `GOOGLE_APPS_SCRIPT_URL` | Apps Script normalization endpoint remains inactive |
| `SCHEDULER_SECRET` | Automated refresh jobs cannot authenticate |
| `OPENFDA_API_KEY` | Optional; keyless openFDA works at a lower rate limit |

## Remaining setup steps

1. Add optional credentials as hosted server-side environment variables.
2. Set `SCHEDULER_SECRET` and configure a scheduled job to call `POST /api/scheduler/refresh`.
3. Configure alert delivery (email, Slack, or another channel) before enabling outbound price and FDA notifications.
4. Re-run `GET /api/health` after credentials are added and confirm every desired provider reports `live`.

## Validation

- Production build: passed
- Route discovery: `/api/dashboard`, `/api/health`, `/api/search`, `/api/watchlists`, `/api/scheduler/refresh`
- Automated tests: 2 passed, 0 failed
- Database migration: generated for 10 normalized tables
