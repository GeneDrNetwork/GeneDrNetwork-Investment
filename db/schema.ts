import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const companies = sqliteTable("companies", {
  id: integer("id").primaryKey({ autoIncrement: true }), ticker: text("ticker").notNull(), name: text("name").notNull(), sector: text("sector").notNull(), industry: text("industry"), description: text("description"), website: text("website"), updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("companies_ticker_idx").on(table.ticker), index("companies_name_idx").on(table.name)]);

export const dailyPrices = sqliteTable("daily_prices", {
  id: integer("id").primaryKey({ autoIncrement: true }), companyId: integer("company_id").references(() => companies.id), symbol: text("symbol").notNull(), date: text("date").notNull(), open: real("open"), high: real("high"), low: real("low"), close: real("close"), volume: integer("volume"), source: text("source").notNull(),
}, table => [uniqueIndex("prices_symbol_date_idx").on(table.symbol, table.date)]);

export const catalysts = sqliteTable("catalysts", {
  id: integer("id").primaryKey({ autoIncrement: true }), externalId: text("external_id"), companyId: integer("company_id").references(() => companies.id), symbol: text("symbol"), type: text("type").notNull(), title: text("title").notNull(), eventDate: text("event_date"), status: text("status"), source: text("source").notNull(), url: text("url"),
}, table => [index("catalysts_date_idx").on(table.eventDate), index("catalysts_symbol_idx").on(table.symbol)]);

export const clinicalTrials = sqliteTable("clinical_trials", {
  id: integer("id").primaryKey({ autoIncrement: true }), nctId: text("nct_id").notNull(), sponsor: text("sponsor"), title: text("title").notNull(), conditions: text("conditions"), phase: text("phase"), status: text("status"), primaryCompletionDate: text("primary_completion_date"), sourceUrl: text("source_url"), updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("trials_nct_idx").on(table.nctId)]);

export const fdaEvents = sqliteTable("fda_events", {
  id: integer("id").primaryKey({ autoIncrement: true }), externalId: text("external_id"), sponsor: text("sponsor"), drug: text("drug"), eventType: text("event_type").notNull(), eventDate: text("event_date"), status: text("status"), sourceUrl: text("source_url"),
}, table => [index("fda_events_date_idx").on(table.eventDate)]);

export const macroIndicators = sqliteTable("macro_indicators", {
  id: integer("id").primaryKey({ autoIncrement: true }), seriesId: text("series_id").notNull(), name: text("name").notNull(), observationDate: text("observation_date").notNull(), value: real("value"), unit: text("unit"), source: text("source").notNull(),
}, table => [uniqueIndex("macro_series_date_idx").on(table.seriesId, table.observationDate)]);

export const news = sqliteTable("news", {
  id: integer("id").primaryKey({ autoIncrement: true }), externalId: text("external_id"), category: text("category").notNull(), title: text("title").notNull(), summary: text("summary"), source: text("source").notNull(), url: text("url").notNull(), publishedAt: integer("published_at", { mode: "timestamp" }).notNull(), importance: integer("importance").notNull().default(50),
}, table => [uniqueIndex("news_url_idx").on(table.url), index("news_category_date_idx").on(table.category, table.publishedAt)]);

export const signals = sqliteTable("signals", {
  id: integer("id").primaryKey({ autoIncrement: true }), symbol: text("symbol"), category: text("category").notNull(), score: integer("score").notNull(), summary: text("summary").notNull(), generatedAt: integer("generated_at", { mode: "timestamp" }).notNull(),
});

export const watchlists = sqliteTable("watchlists", {
  id: integer("id").primaryKey({ autoIncrement: true }), ownerKey: text("owner_key").notNull().default("default"), name: text("name").notNull(), createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("watchlists_owner_name_idx").on(table.ownerKey, table.name)]);

export const watchlistItems = sqliteTable("watchlist_items", {
  id: integer("id").primaryKey({ autoIncrement: true }), watchlistId: integer("watchlist_id").notNull().references(() => watchlists.id, { onDelete: "cascade" }), symbol: text("symbol").notNull(), favorite: integer("favorite", { mode: "boolean" }).notNull().default(false), notes: text("notes"), priceAlert: real("price_alert"), fdaAlerts: integer("fda_alerts", { mode: "boolean" }).notNull().default(false), catalyst: text("catalyst"), createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("watchlist_symbol_idx").on(table.watchlistId, table.symbol)]);

export const updateRuns = sqliteTable("update_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }), runKey: text("run_key").notNull(), trigger: text("trigger").notNull(), status: text("status").notNull(), startedAt: integer("started_at", { mode: "timestamp" }).notNull(), completedAt: integer("completed_at", { mode: "timestamp" }), marketDate: text("market_date").notNull(), warningCount: integer("warning_count").notNull().default(0), errorMessage: text("error_message"), metadata: text("metadata"),
}, table => [uniqueIndex("update_runs_key_idx").on(table.runKey), index("update_runs_date_idx").on(table.marketDate, table.startedAt)]);

export const providerLogs = sqliteTable("provider_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }), runId: integer("run_id").notNull().references(() => updateRuns.id, { onDelete: "cascade" }), provider: text("provider").notNull(), status: text("status").notNull(), message: text("message"), durationMs: integer("duration_ms"), recordedAt: integer("recorded_at", { mode: "timestamp" }).notNull(),
}, table => [index("provider_logs_run_idx").on(table.runId), index("provider_logs_status_idx").on(table.status)]);

export const reports = sqliteTable("reports", {
  id: integer("id").primaryKey({ autoIncrement: true }), runId: integer("run_id").notNull().references(() => updateRuns.id), reportType: text("report_type").notNull(), marketDate: text("market_date").notNull(), title: text("title").notNull(), markdown: text("markdown").notNull(), html: text("html").notNull(), pdfKey: text("pdf_key"), createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("reports_run_type_idx").on(table.runId, table.reportType), index("reports_date_idx").on(table.marketDate, table.reportType)]);

export const companyReports = sqliteTable("company_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }), runId: integer("run_id").notNull().references(() => updateRuns.id), symbol: text("symbol").notNull(), marketDate: text("market_date").notNull(), fundamentalSummary: text("fundamental_summary").notNull(), technicalSummary: text("technical_summary").notNull(), valuationSummary: text("valuation_summary").notNull(), catalystSummary: text("catalyst_summary").notNull(), riskSummary: text("risk_summary").notNull(), investmentThesis: text("investment_thesis").notNull(), createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("company_reports_run_symbol_idx").on(table.runId, table.symbol), index("company_reports_symbol_date_idx").on(table.symbol, table.marketDate)]);

export const earningsEvents = sqliteTable("earnings_events", {
  id: integer("id").primaryKey({ autoIncrement: true }), symbol: text("symbol").notNull(), companyName: text("company_name"), eventDate: text("event_date").notNull(), time: text("time"), fiscalQuarter: text("fiscal_quarter"), epsForecast: real("eps_forecast"), revenueForecast: real("revenue_forecast"), source: text("source").notNull(), updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, table => [uniqueIndex("earnings_symbol_date_idx").on(table.symbol, table.eventDate), index("earnings_date_idx").on(table.eventDate)]);
