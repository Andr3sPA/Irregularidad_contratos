CREATE TABLE "secop_ii_execution_rows" (
	"id" text PRIMARY KEY NOT NULL,
	"contract_id" text NOT NULL,
	"kind" text,
	"created_at" timestamp(3),
	"expected_at" timestamp(3),
	"delivered_at" timestamp(3),
	"expected_progress" numeric,
	"reported_progress" numeric
);
--> statement-breakpoint
CREATE TABLE "secop_ii_modifications" (
	"id" text PRIMARY KEY NOT NULL,
	"contract_id" text NOT NULL,
	"kind" text,
	"registered_at" timestamp(3)
);
--> statement-breakpoint
ALTER TABLE "secop_ii_execution_rows" ADD CONSTRAINT "secop_ii_execution_rows_contract_id_secop_ii_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."secop_ii_contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "secop_ii_modifications" ADD CONSTRAINT "secop_ii_modifications_contract_id_secop_ii_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."secop_ii_contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "secop_ii_execution_contract" ON "secop_ii_execution_rows" USING btree ("contract_id");--> statement-breakpoint
CREATE INDEX "secop_ii_modifications_contract" ON "secop_ii_modifications" USING btree ("contract_id");