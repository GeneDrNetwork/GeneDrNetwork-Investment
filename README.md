# GeneDrNetwork – Investment

GeneDrNetwork – Investment is a responsive institutional-style research dashboard for artificial intelligence, biotechnology, healthcare, genomics, semiconductors, AI infrastructure, and future technology.

The dashboard uses a professional light theme by default and includes an optional persistent dark theme. It is designed for educational and informational research only and does not provide buy or sell recommendations.

## Features

- Market regime, macro, liquidity, and event dashboards
- AI industry and biotechnology research views
- Searchable company analysis with fundamentals, valuation, technical indicators, catalysts, and risks
- Thematic watchlists and daily research signals
- Responsive desktop and mobile navigation
- Light and dark themes with device-local preference storage
- Public Google Sheets JSON adapter and Google Apps Script integration boundary
- Architecture ready for scheduled updates through GitHub Actions or financial APIs

## Technology

- React 19 and TypeScript
- Next-compatible application routing through vinext
- Vite and Cloudflare Workers-compatible output
- Plain modular CSS with responsive breakpoints

## Requirements

- Node.js 22.13 or newer
- npm or pnpm

## Local development

```bash
npm install
npm run dev
```

Open the local URL printed by the development server.

## Production build

```bash
npm run build
```

The production output is written to `dist/`.

## Project structure

```text
app/
  layout.tsx             Site metadata and root layout
  page.tsx               Dashboard UI and interactions
  globals.css            Theme, component, and responsive styles
  lib/googleSheets.ts    Public Sheets and Apps Script data adapters
public/                  Static public assets
worker/                  Cloudflare Worker entry point
db/ and drizzle/         Optional future persistence layer
tests/                   Build/render checks
```

## Google Sheets data integration

The adapter in `app/lib/googleSheets.ts` converts a published Google Sheets URL into a JSON endpoint and normalizes rows into records. A separate Apps Script reader is included for a future normalized backend endpoint.

Only use public, non-sensitive sheet data in browser-accessible feeds. API keys and private credentials must be configured through the hosting platform or local environment variables and must never be committed.

## Live data providers

Phase 2 uses replaceable adapters under `app/lib/providers/`:

- Yahoo Finance chart API: keyless market prices and performance for indices, rates, currencies, commodities, and crypto
- Yahoo Finance News: keyless market, AI, biotechnology, and macro news aggregation
- ClinicalTrials.gov API v2: recruiting biotechnology studies and completion dates
- openFDA: recent drug approval and submission records; an optional key increases rate limits
- FRED: official macroeconomic observations; requires `FRED_API_KEY`
- Google Sheets: optional published-sheet overrides through `GOOGLE_SHEET_URL`

All provider requests use timeout protection, retries, in-memory caching, failure logging, and partial-result aggregation. A failed provider cannot crash the dashboard.

## Secure configuration

Copy the example file for local development:

```bash
cp .env.example .env.local
```

Available variables:

| Variable | Purpose | Required |
| --- | --- | --- |
| `FRED_API_KEY` | Official macroeconomic series | Optional |
| `OPENFDA_API_KEY` | Higher openFDA request limits | Optional |
| `MARKET_DATA_API_KEY` | Future richer fundamentals/analyst adapter | Optional |
| `NEWS_API_KEY` | Future premium news adapter | Optional |
| `OPENAI_API_KEY` | Future server-side generated summaries | Optional |
| `GOOGLE_SHEET_URL` | Published Google Sheet data source | Optional |
| `GOOGLE_APPS_SCRIPT_URL` | Normalized Apps Script endpoint | Optional |
| `SCHEDULER_SECRET` | Protects automated refresh requests | Required for scheduled jobs |

Set hosted values through the hosting platform. Never prefix secret variables with `NEXT_PUBLIC_`.

## API routes

- `GET /api/dashboard` — resilient aggregated dashboard payload
- `GET /api/health` — provider status and missing-key report
- `GET /api/search?q=...` — company, technology, disease, therapy, and conference search
- `GET|POST|DELETE /api/watchlists` — persistent watchlist records
- `POST /api/scheduler/refresh` — protected scheduler entry point
- `GET|POST /api/admin` — authenticated operations status and manual workflow
- `GET /api/reports/:id?format=html|pdf|markdown` — authenticated report export

## Database

The normalized D1 schema includes companies, daily prices, catalysts, clinical trials, FDA events, macro indicators, news, signals, watchlists, and watchlist items. Generate a migration after schema changes with:

```bash
npm run db:generate
```

## Automated intelligence

Phase 3 adds a full NYSE-business-day workflow at 4:30 PM Eastern, durable update history, AI and deterministic analysis, company reports, immutable daily/weekly/monthly report archives, HTML/PDF/Markdown exports, optional email delivery, provider failover, and an Admin Dashboard.

See [AUTOMATION.md](AUTOMATION.md) for complete GitHub Actions, Vercel Cron, server cron, Cloudflare/Sites, email, security, and operational setup.

## Security

- `.env*`, private keys, generated output, dependencies, and local tool state are excluded by `.gitignore`.
- Do not store API keys, passwords, access tokens, or private financial data in source files.
- The Settings inputs are placeholders for future secure hosting integration; they do not embed credentials in the repository.

## Disclaimer

GeneDrNetwork – Investment is for educational and informational purposes only. It does not provide financial, investment, legal, tax, or medical advice. All investments involve risk.
