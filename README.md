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

## Security

- `.env*`, private keys, generated output, dependencies, and local tool state are excluded by `.gitignore`.
- Do not store API keys, passwords, access tokens, or private financial data in source files.
- The Settings inputs are placeholders for future secure hosting integration; they do not embed credentials in the repository.

## Disclaimer

GeneDrNetwork – Investment is for educational and informational purposes only. It does not provide financial, investment, legal, tax, or medical advice. All investments involve risk.
