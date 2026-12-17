/**
 * A small multi-tenant database (lesson A11). Queries are small objects rendered to text with
 * `toSql()` (or `toCommand()` for a cache), and the very same object is what runs, so the text a
 * learner reads can't disagree with the rows they get. A run takes the request's context: the session
 * (verified), the URL and the body (the caller's, never trusted), and whether row-level security is on.
 * A leak is any returned row that belongs to another tenant than the session's.
 */
import { cosine, type Vector } from "../rag/vectors";

export interface Row {
  id: string;
  tenant_id: string;
  [column: string]: unknown;
}

export type Db = Record<string, readonly Row[]>;

/** Where a value in a query comes from. Only the session is to be trusted. */
export type Source = "session" | "url" | "body";

export interface Condition {
  column: string;
  from: Source;
  /** The name of the field in that source, such as `id` in the URL. */
  field: string;
}

export type Query =
  | { kind: "select"; table: string; where: readonly Condition[]; limit?: number }
  | {
      kind: "nearest";
      table: string;
      where: readonly Condition[];
      k: number;
      /** `inside`: the filter is part of the query. `after`: take the top k, then drop other tenants' rows. */
      filter: "inside" | "after";
    }
  | { kind: "cache"; /** What the key is built from. */ key: readonly ("tenant" | "question")[] };

export interface Context {
  session: { userId: string; tenantId: string };
  url: Record<string, string>;
  body: Record<string, string>;
  /** The embedding of the user's question, for a nearest-neighbour query. */
  vector?: Vector;
  question?: string;
}

export interface RunOptions {
  /** Row-level security is enabled on the tables. */
  rls: boolean;
  /** The role the app connects as. An owner bypasses row security unless it is forced. */
  role?: "app" | "owner";
  forced?: boolean;
}

const valueOf = (c: Condition, ctx: Context): string | undefined => {
  if (c.from === "session") return c.field === "tenant_id" ? ctx.session.tenantId : ctx.session.userId;
  return (c.from === "url" ? ctx.url : ctx.body)[c.field];
};

/** The text of the statement, with `$1`… for each value. */
export function toSql(query: Query): string {
  if (query.kind === "cache") return toCommand(query);
  const params = query.where.map((c, i) => `${c.column} = $${i + 1}`);
  if (query.kind === "select") return `SELECT * FROM ${query.table}${params.length ? `\nWHERE ${params.join("\n  AND ")}` : ""}${query.limit ? `\nLIMIT ${query.limit}` : ""};`;
  const vector = `$${query.where.length + 1}`;
  const where = query.filter === "inside" && params.length ? `\nWHERE ${params.join("\n  AND ")}` : "";
  const after = query.filter === "after" ? `\n-- then the app drops other tenants' rows from these ${query.k}` : "";
  return `SELECT id, title FROM ${query.table}${where}\nORDER BY embedding <=> ${vector}\nLIMIT ${query.k};${after}`;
}

/** The cache lookup as a command. */
export function toCommand(query: Extract<Query, { kind: "cache" }>): string {
  return `GET reply:${query.key.map((k) => `{${k}}`).join(":")}`;
}

export interface Param {
  placeholder: string;
  from: Source;
  field: string;
  value: string | undefined;
}

/** The values behind `$1`…, each with where it came from. */
export function paramsOf(query: Query, ctx: Context): Param[] {
  if (query.kind === "cache") return [];
  return query.where.map((c, i) => ({ placeholder: `$${i + 1}`, from: c.from, field: c.field, value: valueOf(c, ctx) }));
}

const rlsApplies = ({ rls, role = "app", forced = false }: RunOptions) => rls && (role === "app" || forced);

const matches = (row: Row, where: readonly Condition[], ctx: Context) => where.every((c) => String(row[c.column]) === valueOf(c, ctx));

export interface RunResult {
  rows: Row[];
  /** Rows the database or the app took out: for the animation to show what was stopped. */
  removed: Row[];
  /** Rows that belong to another tenant than the session's. */
  leaked: Row[];
  verdict: "safe" | "leaks";
}

const finish = (rows: Row[], removed: Row[], ctx: Context): RunResult => {
  const leaked = rows.filter((r) => r.tenant_id !== ctx.session.tenantId);
  return { rows, removed, leaked, verdict: leaked.length > 0 ? "leaks" : "safe" };
};

export function run(db: Db, query: Query, ctx: Context, options: RunOptions): RunResult {
  if (query.kind === "cache") {
    const key = (tenant: string, question: string) => query.key.map((k) => (k === "tenant" ? tenant : question)).join("|");
    const wanted = key(ctx.session.tenantId, ctx.question ?? "");
    // The cache is a plain store: one entry per key, the first one written.
    const hit = (db.cache_entries ?? []).find((r) => key(r.tenant_id, String(r.question)) === wanted);
    return finish(hit ? [hit] : [], [], ctx);
  }

  const table = db[query.table] ?? [];
  const security = rlsApplies(options);
  const mine = (r: Row) => !security || r.tenant_id === ctx.session.tenantId;

  if (query.kind === "select") {
    const found = table.filter((r) => matches(r, query.where, ctx));
    const rows = found.filter(mine).slice(0, query.limit ?? Infinity);
    return finish(rows, found.filter((r) => !mine(r)), ctx);
  }

  const vector = ctx.vector ?? [];
  const candidates = table.filter((r) => (query.filter === "inside" ? matches(r, query.where, ctx) : true)).filter(mine);
  const ranked = [...candidates].sort((a, b) => cosine(vector, b.embedding as Vector) - cosine(vector, a.embedding as Vector)).slice(0, query.k);
  if (query.filter === "inside") return finish(ranked, [], ctx);
  // After the top k: other tenants' rows are dropped, and what is left may be short.
  const kept = ranked.filter((r) => matches(r, query.where, ctx));
  return finish(kept, ranked.filter((r) => !kept.includes(r)), ctx);
}

export type Design = "shared" | "schema" | "database";

export interface Customer {
  /** How many tenants of this kind there are. */
  count: number;
  /** The contract requires the data in its own database, or in a region of its own. */
  ownDatabase: boolean;
  /** A few customers need their own schema (for example, custom tables) without a database of their own. */
  ownTables?: boolean;
}

/** The cheapest design that meets what the customer needs. */
export function designFor(customer: Customer): Design {
  if (customer.ownDatabase) return "database";
  if (customer.ownTables) return "schema";
  return "shared";
}
