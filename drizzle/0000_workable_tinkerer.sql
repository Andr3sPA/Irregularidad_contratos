CREATE TABLE "secop_ii_contracts" (
	"id" text PRIMARY KEY NOT NULL,
	"reference" text,
	"source_process_reference" text,
	"process_id" text,
	"entity_code" text NOT NULL,
	"entity_name" text,
	"supplier_code" text,
	"department" text NOT NULL,
	"municipality" text,
	"subject" text,
	"status" text,
	"modality" text,
	"category" text,
	"published_value" numeric,
	"signed_at" timestamp(3) NOT NULL,
	"source_updated_at" timestamp(3),
	"source_url" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "secop_ii_processes" (
	"id" text PRIMARY KEY NOT NULL,
	"entity_code" text NOT NULL,
	"reference" text,
	"source_url" text
);
--> statement-breakpoint
ALTER TABLE "secop_ii_contracts" ADD CONSTRAINT "secop_ii_contracts_process_id_secop_ii_processes_id_fk" FOREIGN KEY ("process_id") REFERENCES "public"."secop_ii_processes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "secop_ii_contracts_pilot_cursor" ON "secop_ii_contracts" USING btree ("department","signed_at","id");