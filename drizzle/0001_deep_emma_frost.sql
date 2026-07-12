CREATE TABLE `company_reports` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`run_id` integer NOT NULL,
	`symbol` text NOT NULL,
	`market_date` text NOT NULL,
	`fundamental_summary` text NOT NULL,
	`technical_summary` text NOT NULL,
	`valuation_summary` text NOT NULL,
	`catalyst_summary` text NOT NULL,
	`risk_summary` text NOT NULL,
	`investment_thesis` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`run_id`) REFERENCES `update_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `company_reports_run_symbol_idx` ON `company_reports` (`run_id`,`symbol`);--> statement-breakpoint
CREATE INDEX `company_reports_symbol_date_idx` ON `company_reports` (`symbol`,`market_date`);--> statement-breakpoint
CREATE TABLE `earnings_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`symbol` text NOT NULL,
	`company_name` text,
	`event_date` text NOT NULL,
	`time` text,
	`fiscal_quarter` text,
	`eps_forecast` real,
	`revenue_forecast` real,
	`source` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `earnings_symbol_date_idx` ON `earnings_events` (`symbol`,`event_date`);--> statement-breakpoint
CREATE INDEX `earnings_date_idx` ON `earnings_events` (`event_date`);--> statement-breakpoint
CREATE TABLE `provider_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`run_id` integer NOT NULL,
	`provider` text NOT NULL,
	`status` text NOT NULL,
	`message` text,
	`duration_ms` integer,
	`recorded_at` integer NOT NULL,
	FOREIGN KEY (`run_id`) REFERENCES `update_runs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `provider_logs_run_idx` ON `provider_logs` (`run_id`);--> statement-breakpoint
CREATE INDEX `provider_logs_status_idx` ON `provider_logs` (`status`);--> statement-breakpoint
CREATE TABLE `reports` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`run_id` integer NOT NULL,
	`report_type` text NOT NULL,
	`market_date` text NOT NULL,
	`title` text NOT NULL,
	`markdown` text NOT NULL,
	`html` text NOT NULL,
	`pdf_key` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`run_id`) REFERENCES `update_runs`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reports_run_type_idx` ON `reports` (`run_id`,`report_type`);--> statement-breakpoint
CREATE INDEX `reports_date_idx` ON `reports` (`market_date`,`report_type`);--> statement-breakpoint
CREATE TABLE `update_runs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`run_key` text NOT NULL,
	`trigger` text NOT NULL,
	`status` text NOT NULL,
	`started_at` integer NOT NULL,
	`completed_at` integer,
	`market_date` text NOT NULL,
	`warning_count` integer DEFAULT 0 NOT NULL,
	`error_message` text,
	`metadata` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `update_runs_key_idx` ON `update_runs` (`run_key`);--> statement-breakpoint
CREATE INDEX `update_runs_date_idx` ON `update_runs` (`market_date`,`started_at`);