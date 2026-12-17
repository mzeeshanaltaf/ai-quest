/** Tenant Guard: run each code path as `u-101` of `t-acme`, then pick a design for three customers. */
import { CONTEXT, DB, DESIGN_ROUNDS, GUARD_CASES, type GuardCase } from "@/data/topics/ai-app-engineering/tenancy";
import { paramsOf, run, toSql, toCommand, type Design } from "@/lib/appeng/tenancy";

export { MAX_SCORE } from "./max";
export { DESIGN_ROUNDS, GUARD_CASES };

export const runCase = (c: GuardCase) => run(DB, c.query, CONTEXT, c.options);

/** The text the learner reads, made from the query object that runs. */
export const codeOf = (c: GuardCase) => (c.query.kind === "cache" ? toCommand(c.query) : toSql(c.query));
export const paramsFor = (c: GuardCase) => paramsOf(c.query, CONTEXT);

export const DESIGNS: { id: Design; text: string }[] = [
  { id: "shared", text: "Shared tables, a tenant_id column and row-level security" },
  { id: "schema", text: "A schema for each tenant, in one database" },
  { id: "database", text: "A database for each tenant" },
];
