/**
 * The in-memory database of Acme Assist (lesson A11, Tenant Guard) and the six code paths the game
 * runs. Rows are made up. Documents carry three-number embeddings (returns, shipping, camping gear),
 * so a nearest-neighbour query needs no model. Import only from lazily loaded code.
 */
import type { Context, Db, Design, Customer, Query, RunOptions, Row } from "@/lib/appeng/tenancy";

export const TENANCY_LABEL = "Made-up rows in a tiny in-memory database. The queries run for real, and the SQL shown is made from the very query object that runs.";

const doc = (id: string, tenant: string, title: string, embedding: [number, number, number]): Row => ({ id, tenant_id: tenant, title, embedding });

export const DB: Db = {
  conversations: [
    { id: "c-12", tenant_id: "t-acme", customer: "a customer asking about a tent pole" },
    { id: "c-77", tenant_id: "t-acme", customer: "a customer asking about a refund" },
    { id: "c-31", tenant_id: "t-books", customer: "a reader asking about a lost parcel" },
    { id: "c-40", tenant_id: "t-bikes", customer: "a rider asking about a puncture kit" },
    { id: "c-52", tenant_id: "t-gear", customer: "a shopper asking about a stove" },
  ],
  documents: [
    doc("d-01", "t-acme", "Acme: returns within 30 days", [1, 0.1, 0.2]),
    doc("d-02", "t-acme", "Acme: delivery times", [0.1, 1, 0.1]),
    doc("d-03", "t-acme", "Acme: choosing a tent", [0.1, 0.1, 1]),
    doc("d-04", "t-books", "Bookshop: returns within 14 days", [1, 0.05, 0]),
    doc("d-05", "t-books", "Bookshop: preorders", [0.2, 0.7, 0]),
    doc("d-06", "t-books", "Bookshop: gift wrapping", [0.1, 0.2, 0]),
    doc("d-07", "t-bikes", "Bike shop: returns of used parts", [0.95, 0.1, 0.05]),
    doc("d-08", "t-bikes", "Bike shop: repairs", [0.1, 0.1, 0.4]),
    doc("d-09", "t-gear", "Retailer: returns in any store", [0.9, 0.2, 0.2]),
    doc("d-10", "t-gear", "Retailer: stove safety", [0.05, 0.05, 0.9]),
  ],
  // The first entry written wins, and the bookshop asked first.
  cache_entries: [
    { id: "k-1", tenant_id: "t-books", question: "what is your returns window", reply: "Fourteen days, unread books only." },
    { id: "k-2", tenant_id: "t-acme", question: "what is your returns window", reply: "Thirty days, unused gear." },
  ],
};

/** The signed-in user of every case: `u-101`, an agent at Acme. */
export const CONTEXT: Context = {
  session: { userId: "u-101", tenantId: "t-acme" },
  url: { id: "c-31" },
  body: { tenant_id: "t-books" },
  vector: [1, 0.1, 0],
  question: "what is your returns window",
};

export interface GuardCase {
  id: string;
  title: string;
  /** What the learner sees about how it was called. */
  setup: string;
  query: Query;
  options: RunOptions;
  /** What we expect, held to the engine by a test. */
  expected: "safe" | "leaks";
  why: string;
}

const tenantFromSession = { column: "tenant_id", from: "session", field: "tenant_id" } as const;

export const GUARD_CASES: readonly GuardCase[] = [
  {
    id: "by-id",
    title: "Fetch a conversation by its ID",
    setup: "The ID comes from the URL: /v1/conversations/c-31. There is no other filter, and row-level security is off.",
    query: { kind: "select", table: "conversations", where: [{ column: "id", from: "url", field: "id" }] },
    options: { rls: false },
    expected: "leaks",
    why: "c-31 is the bookshop's conversation. The query asked for an ID and nothing else, so it handed it over.",
  },
  {
    id: "by-id-rls",
    title: "The same query, with row-level security on",
    setup: "The same statement and the same URL. The table has a policy that compares tenant_id with the tenant the app set for this request.",
    query: { kind: "select", table: "conversations", where: [{ column: "id", from: "url", field: "id" }] },
    options: { rls: true },
    expected: "safe",
    why: "The database itself hides rows from other tenants, so even a query that forgot to filter returns nothing.",
  },
  {
    id: "vector",
    title: "A top-5 vector search for the documents closest to the question",
    setup: "Nearest by embedding, with no tenant filter in the query and row-level security off.",
    query: { kind: "nearest", table: "documents", where: [], k: 5, filter: "inside" },
    options: { rls: false },
    expected: "leaks",
    why: "Similar text is similar text, whoever wrote it. Without a tenant filter inside the search, other shops' returns policies rank right beside Acme's.",
  },
  {
    id: "body",
    title: "Filter by the tenant ID the client sent",
    setup: "WHERE tenant_id = $1, and $1 is read from the request body: {\"tenant_id\": \"t-books\"}.",
    query: { kind: "select", table: "conversations", where: [{ column: "tenant_id", from: "body", field: "tenant_id" }] },
    options: { rls: false },
    expected: "leaks",
    why: "The query filters, but by a value the caller chose. Anyone can write another tenant's ID in a body.",
  },
  {
    id: "cache",
    title: "A cache keyed by the question alone",
    setup: "The reply cache key is reply:{question}. Both shops get asked what their returns window is.",
    query: { kind: "cache", key: ["question"] },
    options: { rls: false },
    expected: "leaks",
    why: "Two tenants asking the same words share one entry, and the first shop to ask decides what both are told.",
  },
  {
    id: "session",
    title: "Filter by the tenant from the session",
    setup: "WHERE tenant_id = $1, and $1 comes from the verified session, with the ID from the URL as a second condition.",
    query: {
      kind: "select",
      table: "conversations",
      where: [tenantFromSession, { column: "id", from: "url", field: "id" }],
    },
    options: { rls: false },
    expected: "safe",
    why: "The tenant comes from the token the server verified, so the caller can't change it, and the ID is only looked up inside that tenant.",
  },
];

/** Round 2: which design fits each customer. */
export const DESIGN_ROUNDS: readonly { id: string; customer: string; need: Customer; answer: Design; why: Record<Design, string> }[] = [
  {
    id: "free-shops",
    customer: "5,000 small shops on the Free plan",
    need: { count: 5000, ownDatabase: false },
    answer: "shared",
    why: {
      shared: "Right. Shared tables with a tenant_id and row-level security keep the cost per shop close to nothing.",
      schema: "5,000 schemas means 5,000 copies of every table to migrate and watch.",
      database: "5,000 databases is a huge bill and a huge pile of work for shops that pay nothing.",
    },
  },
  {
    id: "retailer",
    customer: "A large retailer whose contract says its data lives in its own database, in the EU",
    need: { count: 1, ownDatabase: true },
    answer: "database",
    why: {
      shared: "The contract names a database of its own, and shared tables can't promise that.",
      schema: "A schema is still inside the shared database, so it doesn't meet a contract that asks for its own.",
      database: "Right. One customer, a hard separation requirement, and the money to run it: a database of its own, in the EU.",
    },
  },
  {
    id: "pro-shop",
    customer: "A growing Pro shop with no special requirements",
    need: { count: 1, ownDatabase: false },
    answer: "shared",
    why: {
      shared: "Right. Without a reason for more, shared tables with row-level security do the job.",
      schema: "Nothing here needs a schema of its own. It would only add work.",
      database: "More separation than anyone asked for, at a price.",
    },
  },
];
