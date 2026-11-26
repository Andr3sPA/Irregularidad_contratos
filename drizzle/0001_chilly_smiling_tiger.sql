CREATE TABLE "secop_i_pilot_rows" (
	"row_id" text PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"award_id" text,
	"notice" text,
	"reference" text,
	"status" text,
	"currency" text,
	"initial_value" numeric,
	"additions_value" numeric,
	"total_value" numeric,
	"signed_at" timestamp(3) NOT NULL,
	"source_url" text
);
--> statement-breakpoint
CREATE INDEX "secop_i_pilot_rows_uid" ON "secop_i_pilot_rows" USING btree ("uid");