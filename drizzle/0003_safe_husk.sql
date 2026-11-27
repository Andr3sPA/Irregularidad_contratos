CREATE TABLE "secop_ii_pilot_checkpoint" (
	"scope" text PRIMARY KEY NOT NULL,
	"revision" integer DEFAULT 0 NOT NULL,
	"rows_read" integer DEFAULT 0 NOT NULL,
	"rows_linked" integer DEFAULT 0 NOT NULL,
	"signed_at" text,
	"contract_id" text,
	"exhausted" boolean DEFAULT false NOT NULL
);
