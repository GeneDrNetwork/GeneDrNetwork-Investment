CREATE TABLE `catalysts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`external_id` text,
	`company_id` integer,
	`symbol` text,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`event_date` text,
	`status` text,
	`source` text NOT NULL,
	`url` text,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `catalysts_date_idx` ON `catalysts` (`event_date`);--> statement-breakpoint
CREATE INDEX `catalysts_symbol_idx` ON `catalysts` (`symbol`);--> statement-breakpoint
CREATE TABLE `clinical_trials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nct_id` text NOT NULL,
	`sponsor` text,
	`title` text NOT NULL,
	`conditions` text,
	`phase` text,
	`status` text,
	`primary_completion_date` text,
	`source_url` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trials_nct_idx` ON `clinical_trials` (`nct_id`);--> statement-breakpoint
CREATE TABLE `companies` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ticker` text NOT NULL,
	`name` text NOT NULL,
	`sector` text NOT NULL,
	`industry` text,
	`description` text,
	`website` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `companies_ticker_idx` ON `companies` (`ticker`);--> statement-breakpoint
CREATE INDEX `companies_name_idx` ON `companies` (`name`);--> statement-breakpoint
CREATE TABLE `daily_prices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`company_id` integer,
	`symbol` text NOT NULL,
	`date` text NOT NULL,
	`open` real,
	`high` real,
	`low` real,
	`close` real,
	`volume` integer,
	`source` text NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `prices_symbol_date_idx` ON `daily_prices` (`symbol`,`date`);--> statement-breakpoint
CREATE TABLE `fda_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`external_id` text,
	`sponsor` text,
	`drug` text,
	`event_type` text NOT NULL,
	`event_date` text,
	`status` text,
	`source_url` text
);
--> statement-breakpoint
CREATE INDEX `fda_events_date_idx` ON `fda_events` (`event_date`);--> statement-breakpoint
CREATE TABLE `macro_indicators` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`series_id` text NOT NULL,
	`name` text NOT NULL,
	`observation_date` text NOT NULL,
	`value` real,
	`unit` text,
	`source` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `macro_series_date_idx` ON `macro_indicators` (`series_id`,`observation_date`);--> statement-breakpoint
CREATE TABLE `news` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`external_id` text,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`summary` text,
	`source` text NOT NULL,
	`url` text NOT NULL,
	`published_at` integer NOT NULL,
	`importance` integer DEFAULT 50 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `news_url_idx` ON `news` (`url`);--> statement-breakpoint
CREATE INDEX `news_category_date_idx` ON `news` (`category`,`published_at`);--> statement-breakpoint
CREATE TABLE `signals` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text,
	`category` text NOT NULL,
	`score` integer NOT NULL,
	`summary` text NOT NULL,
	`generated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `watchlist_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`watchlist_id` integer NOT NULL,
	`symbol` text NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`notes` text,
	`price_alert` real,
	`fda_alerts` integer DEFAULT false NOT NULL,
	`catalyst` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`watchlist_id`) REFERENCES `watchlists`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `watchlist_symbol_idx` ON `watchlist_items` (`watchlist_id`,`symbol`);--> statement-breakpoint
CREATE TABLE `watchlists` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner_key` text DEFAULT 'default' NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `watchlists_owner_name_idx` ON `watchlists` (`owner_key`,`name`);