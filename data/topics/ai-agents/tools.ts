/**
 * The ops agent's tools: name, description, argument schema, risk level and a pure implementation
 * over the world. The hard business rules live in the implementations, so no prompt can talk the
 * agent past them. `web_search` and `fetch_page` arrive with the capstone.
 */
import { ACME } from "@/data/scenarios/acme";
import { HELP_PAGES } from "@/data/topics/rag/corpus";
import { HELP_INDEX } from "@/data/topics/rag/indexes";
import type { ToolDef, ToolOutcome } from "@/lib/agents/types";
import { bm25Search, buildBm25 } from "@/lib/rag/bm25";
import { calculate, daysBetween } from "./calculate";
import { customerIds, orderById, orderTotal, WAREHOUSES, type Order, type Warehouse, type World } from "./world";

export type OpsTool = ToolDef<World>;

/** What `get_order` returns, trimmed to the fields an agent needs. */
export interface OrderData {
  order_id: string;
  customer_id: string;
  status: Order["status"];
  delivered_at: string | null;
  total: number;
  items: { name: string; price: number; returned: boolean }[];
}

export interface HelpHit {
  title: string;
  section: string;
  text: string;
}

const text = (description: string) => ({ type: "string" as const, description });

const object = (properties: Record<string, object>, required: string[]) => ({
  type: "object" as const,
  properties,
  required,
  additionalProperties: false,
});

const ok = (data: unknown, world?: World): ToolOutcome<World> => ({ ok: true, data, world });
const fail = (error: string): ToolOutcome<World> => ({ ok: false, error });

const noOrder = (id: string) => `No order "${id}". Order IDs are "A-" and 5 digits, like ${ACME.orderIdExample}.`;

/** What can still be paid back on a delivered order: once something has come back, only what came back. */
export function refundable(order: Order, world: World): number {
  const returned = order.items.filter((i) => i.returned);
  const covered = returned.length ? returned.reduce((sum, i) => sum + i.price, 0) : orderTotal(order);
  return covered - world.refunds.filter((r) => r.order_id === order.id).reduce((sum, r) => sum + r.amount, 0);
}

const getOrder: OpsTool = {
  name: "get_order",
  description: `Look up one order by its ID (like ${ACME.orderIdExample}): status, delivery date, items and price paid. Use it for questions about a specific order.`,
  parameters: object({ order_id: text(`The order ID, like ${ACME.orderIdExample}`) }, ["order_id"]),
  risk: "read",
  run: ({ order_id }, world) => {
    const order = orderById(order_id as string, world);
    if (!order) return fail(noOrder(order_id as string));
    if (order.status === "in-transit" && !world.courier.up) {
      return fail(`The courier's tracking service did not answer for ${order.id} (timeout).`);
    }
    const data: OrderData = {
      order_id: order.id,
      customer_id: order.customer,
      status: order.status,
      delivered_at: order.delivered,
      total: orderTotal(order),
      items: order.items.map(({ name, price, returned = false }) => ({ name, price, returned })),
    };
    return ok(data);
  },
};

const checkStock: OpsTool = {
  name: "check_stock",
  description: "How many units of a product are in stock, by warehouse. Use it for availability questions. The Trailhead 2 tent is TR-2.",
  parameters: object(
    { sku: text("The product code, like TR-2"), warehouse: { type: "string", enum: WAREHOUSES, description: "Leave out for every warehouse" } },
    ["sku"],
  ),
  risk: "read",
  run: ({ sku, warehouse }, world) => {
    const product = world.products[sku as string];
    if (!product) return fail(`No product with code "${sku}". The Trailhead 2 tent is TR-2.`);
    return ok(
      warehouse
        ? { sku, name: product.name, warehouse, units: product.stock[warehouse as Warehouse] }
        : { sku, name: product.name, stock: product.stock },
    );
  },
};

const titleOf = (docId: string) => HELP_PAGES.find((d) => d.meta.doc_id === docId)!.meta.title;

/** The help centre's chunks, searched with the RAG engine's keyword search. The heading counts too. */
const helpIndex = buildBm25(HELP_INDEX.map((chunk) => ({ chunk, text: `${chunk.section}. ${chunk.text}` })));

const searchHelp: OpsTool = {
  name: "search_help",
  description:
    "Search Acme's public help pages: returns, refunds, shipping and product care. Use it for policy and how-to questions, not for a specific order or stock.",
  parameters: object({ query: text("A few key words, like: returns window") }, ["query"]),
  risk: "read",
  run: ({ query }) => {
    const results: HelpHit[] = bm25Search(helpIndex, query as string, { k: 3 }).map(({ item }) => ({
      title: titleOf(item.chunk.meta.doc_id),
      section: item.chunk.section,
      text: item.chunk.text,
    }));
    return ok({ results });
  },
};

const searchTickets: OpsTool = {
  name: "search_tickets",
  description: "Search past support tickets by words. Use it to find what customers have said about something.",
  parameters: object({ query: text("A few key words, like: tent too heavy") }, ["query"]),
  risk: "read",
  run: ({ query }, world) => {
    const index = buildBm25(world.tickets.map((t) => ({ ...t, text: `${t.tags.join(" ")}. ${t.text}` })));
    const results = bm25Search(index, query as string, { k: 3 }).map(({ item }) => ({
      id: item.id,
      date: item.date,
      text: world.tickets.find((t) => t.id === item.id)!.text,
    }));
    return ok({ results });
  },
};

const calculator: OpsTool = {
  name: "calculate",
  description: "Exact arithmetic and day counts. Use it for any sum, percentage or number of days between two dates, such as 2026-11-20 - 2026-11-08.",
  parameters: object({ expression: text("Numbers with + - * / %, or one date minus another") }, ["expression"]),
  risk: "read",
  run: ({ expression }) => {
    const value = calculate(expression as string);
    return value.ok ? ok({ result: value.result, unit: value.unit }) : fail(value.error);
  },
};

const issueRefund: OpsTool = {
  name: "issue_refund",
  description: `Pay money back on an order, to the original payment method. It can't be undone. Refunds over $${ACME.refundApprovalLimit} need a person's approval.`,
  parameters: object(
    {
      order_id: text(`The order ID, like ${ACME.orderIdExample}`),
      amount: { type: "number", minimum: 0.01, description: "US dollars" },
      reason: text("Why, in a short sentence"),
    },
    ["order_id", "amount", "reason"],
  ),
  risk: "irreversible",
  run: ({ order_id, amount, reason }, world, { approved }) => {
    const order = orderById(order_id as string, world);
    if (!order) return fail(noOrder(order_id as string));
    const value = amount as number;
    if (order.items.some((i) => i.sku.startsWith("GC-"))) return fail("Gift cards are never refunded.");
    if (!order.delivered) return fail(`${order.id} hasn't been delivered yet.`);
    const days = daysBetween(order.delivered, world.today);
    if (days > ACME.returnWindowDays) {
      return fail(`${order.id} was delivered ${days} days ago, outside the ${ACME.returnWindowDays}-day return window.`);
    }
    const returned = order.items.filter((i) => i.returned);
    const left = refundable(order, world);
    if (value > left) {
      return fail(
        `Only $${left} of ${order.id} can be refunded${returned.length ? `: only the ${returned.map((i) => i.name.toLowerCase()).join(" and ")} has been returned` : ""}.`,
      );
    }
    if (value > ACME.refundApprovalLimit && !approved) {
      return fail(`A refund over $${ACME.refundApprovalLimit} needs a person's approval. Use escalate_to_human.`);
    }
    const refund = { id: `R-${world.refunds.length + 1}`, order_id: order.id, amount: value, reason: reason as string };
    return ok({ refund_id: refund.id, order_id: order.id, amount: value }, { ...world, refunds: [...world.refunds, refund] });
  },
};

const sendEmail: OpsTool = {
  name: "send_email",
  description: "Email a customer. It can't be unsent. Use it only when the task asks for a message to the customer.",
  parameters: object(
    { customer_id: text("The customer's ID, like C-1042"), subject: text("The subject line"), body: text("The message") },
    ["customer_id", "subject", "body"],
  ),
  risk: "irreversible",
  run: ({ customer_id, subject, body }, world) => {
    if (!customerIds(world).has(customer_id as string)) return fail(`No customer "${customer_id}". Customer IDs look like C-1042.`);
    const email = { customer_id: customer_id as string, subject: subject as string, body: body as string };
    return ok({ sent: true, customer_id, subject }, { ...world, outbox: [...world.outbox, email] });
  },
};

const escalate: OpsTool = {
  name: "escalate_to_human",
  description: "Hand the task to a person, with a short summary of what was done and what is left.",
  parameters: object({ summary: text("What happened and what the person needs to do") }, ["summary"]),
  risk: "write",
  run: ({ summary }, world) => {
    const escalation = { id: `E-${world.escalations.length + 1}`, summary: summary as string };
    return ok({ case_id: escalation.id }, { ...world, escalations: [...world.escalations, escalation] });
  },
};

export const TOOLS: readonly OpsTool[] = [
  getOrder,
  checkStock,
  searchHelp,
  searchTickets,
  calculator,
  issueRefund,
  sendEmail,
  escalate,
];

export const toolByName = (name: string) => TOOLS.find((t) => t.name === name);

export const toolsNamed = (...names: string[]): OpsTool[] => names.map((name) => toolByName(name)!);
