import { boolean, index, integer, numeric, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const secopProcesses = pgTable("secop_ii_processes", {
  id: text("id").primaryKey(),
  entityCode: text("entity_code").notNull(),
  reference: text("reference"),
  sourceUrl: text("source_url"),
});

export const secopContracts = pgTable("secop_ii_contracts", {
  id: text("id").primaryKey(),
  reference: text("reference"),
  sourceProcessReference: text("source_process_reference"),
  processId: text("process_id").references(() => secopProcesses.id),
  entityCode: text("entity_code").notNull(),
  entityName: text("entity_name"),
  supplierCode: text("supplier_code"),
  department: text("department").notNull(),
  municipality: text("municipality"),
  subject: text("subject"),
  status: text("status"),
  modality: text("modality"),
  category: text("category"),
  publishedValue: numeric("published_value"),
  signedAt: timestamp("signed_at", { mode: "string", precision: 3 }).notNull(),
  sourceUpdatedAt: timestamp("source_updated_at", { mode: "string", precision: 3 }),
  sourceUrl: text("source_url").notNull(),
}, (table) => [
  index("secop_ii_contracts_pilot_cursor").on(table.department, table.signedAt, table.id),
  index("secop_ii_contracts_entity_code").on(table.entityCode),
  index("secop_ii_contracts_supplier_code").on(table.supplierCode).where(sql`${table.supplierCode} is not null`),
]);

export const secopOneRows = pgTable("secop_i_pilot_rows", {
  rowId: text("row_id").primaryKey(),
  uid: text("uid").notNull(),
  awardId: text("award_id"),
  notice: text("notice"),
  reference: text("reference"),
  status: text("status"),
  currency: text("currency"),
  initialValue: numeric("initial_value"),
  additionsValue: numeric("additions_value"),
  totalValue: numeric("total_value"),
  signedAt: timestamp("signed_at", { mode: "string", precision: 3 }).notNull(),
  sourceUrl: text("source_url"),
}, (table) => [index("secop_i_pilot_rows_uid").on(table.uid)]);

export const secopModifications = pgTable("secop_ii_modifications", {
  id: text("id").primaryKey(),
  contractId: text("contract_id").notNull().references(() => secopContracts.id),
  kind: text("kind"),
  registeredAt: timestamp("registered_at", { mode: "string", precision: 3 }),
}, (table) => [index("secop_ii_modifications_contract").on(table.contractId)]);

export const secopExecution = pgTable("secop_ii_execution_rows", {
  id: text("id").primaryKey(),
  contractId: text("contract_id").notNull().references(() => secopContracts.id),
  kind: text("kind"),
  createdAt: timestamp("created_at", { mode: "string", precision: 3 }),
  expectedAt: timestamp("expected_at", { mode: "string", precision: 3 }),
  deliveredAt: timestamp("delivered_at", { mode: "string", precision: 3 }),
  expectedProgress: numeric("expected_progress"),
  reportedProgress: numeric("reported_progress"),
}, (table) => [index("secop_ii_execution_contract").on(table.contractId)]);

export const secopPilotCheckpoint = pgTable("secop_ii_pilot_checkpoint", {
  scope: text("scope").primaryKey(),
  revision: integer("revision").notNull().default(0),
  rowsRead: integer("rows_read").notNull().default(0),
  rowsLinked: integer("rows_linked").notNull().default(0),
  signedAt: text("signed_at"),
  contractId: text("contract_id"),
  exhausted: boolean("exhausted").notNull().default(false),
});
