import { or, sql } from "drizzle-orm";
import { secopContracts as contracts } from "../../db/schema/index.ts";

const missingSubject = sql`nullif(regexp_replace(${contracts.subject}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingModality = sql`nullif(regexp_replace(${contracts.modality}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingStatus = sql`nullif(regexp_replace(${contracts.status}, '^\\s+|\\s+$', '', 'g'), '') is null`;
const missingValue = sql`${contracts.publishedValue} is null`;

export const incompleteContract = or(missingSubject, missingModality, missingStatus, missingValue);
