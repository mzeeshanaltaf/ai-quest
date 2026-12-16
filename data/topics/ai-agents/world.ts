/**
 * The state Acme's ops agent acts on (docs/curriculum/ai-agents.md, "The running example"). All of it
 * is fictional, and customers are IDs, not names. Import it only from lazily loaded code (animations,
 * game logic). Tools never write into it: they return a changed copy.
 */

import type { MemoryStore } from "@/lib/agents/memory";

/** The world's date. Day counts use this, never the real clock. */
export const TODAY = "2026-11-20";

export const WAREHOUSES = ["north", "south", "eu-hub"] as const;
export type Warehouse = (typeof WAREHOUSES)[number];

export interface OrderItem {
  sku: string;
  name: string;
  /** US dollars paid. */
  price: number;
  /** The item has come back to the warehouse. */
  returned?: boolean;
}

export interface Order {
  id: string;
  customer: string;
  placed: string;
  status: "delivered" | "in-transit";
  delivered: string | null;
  items: readonly OrderItem[];
}

export interface Product {
  name: string;
  stock: Readonly<Record<Warehouse, number>>;
}

export interface Ticket {
  id: string;
  date: string;
  customer: string;
  text: string;
  tags: readonly string[];
}

export interface World {
  today: string;
  orders: readonly Order[];
  products: Readonly<Record<string, Product>>;
  tickets: readonly Ticket[];
  /** Refunds paid. The source of truth for what was refunded. */
  refunds: readonly { id: string; order_id: string; amount: number; reason: string }[];
  outbox: readonly { customer_id: string; subject: string; body: string }[];
  escalations: readonly { id: string; summary: string }[];
  /** Long-term memory by customer ID (lesson I7). */
  memory: MemoryStore;
  /** The courier's tracking service. Its flaky returns service, with a failure schedule, is in `failures.ts`. */
  courier: { up: boolean };
}

const order = (
  id: string,
  customer: string,
  placed: string,
  delivered: string | null,
  items: OrderItem[],
): Order => ({ id, customer, placed, status: delivered ? "delivered" : "in-transit", delivered, items });

const ticket = (id: string, date: string, customer: string, tags: string[], text: string): Ticket => ({
  id,
  date,
  customer,
  tags,
  text,
});

const ORDERS: readonly Order[] = [
  // Delivered 12 days before today; over the approval limit.
  order("A-10234", "C-1042", "2026-11-02", "2026-11-08", [{ sku: "TR-2", name: "Trailhead 2 tent", price: 149 }]),
  // Delivered 54 days before today; outside the return window.
  order("A-10377", "C-1187", "2026-09-22", "2026-09-27", [{ sku: "RB-1", name: "Ridgeline boots", price: 119 }]),
  order("A-10412", "C-1203", "2026-11-15", "2026-11-15", [{ sku: "GC-50", name: "Gift card", price: 50 }]),
  order("A-10458", "C-1310", "2026-11-16", null, [{ sku: "HL-1", name: "Head torch", price: 35 }]),
  order("A-10501", "C-1042", "2026-11-09", "2026-11-13", [{ sku: "WB-1", name: "Water bottle", price: 24 }]),
  // Two items; the sleeping mat has come back.
  order("A-10533", "C-1458", "2026-10-28", "2026-11-02", [
    { sku: "SM-1", name: "Sleeping mat", price: 58, returned: true },
    { sku: "ST-1", name: "Camping stove", price: 39 },
  ]),
];

const PRODUCTS: Readonly<Record<string, Product>> = {
  "TR-2": { name: "Trailhead 2 tent", stock: { north: 4, south: 0, "eu-hub": 12 } },
  "RB-1": { name: "Ridgeline boots", stock: { north: 0, south: 3, "eu-hub": 7 } },
  "SM-1": { name: "Sleeping mat", stock: { north: 9, south: 14, "eu-hub": 6 } },
  "ST-1": { name: "Camping stove", stock: { north: 2, south: 5, "eu-hub": 0 } },
  "HL-1": { name: "Head torch", stock: { north: 21, south: 8, "eu-hub": 17 } },
  "WB-1": { name: "Water bottle", stock: { north: 30, south: 26, "eu-hub": 41 } },
};

const TICKETS: readonly Ticket[] = [
  ticket("T-301", "2026-06-02", "C-1121", ["tent", "weight"], "Love the Trailhead 2 at the campsite, but it is too heavy for bikepacking."),
  ticket("T-302", "2026-06-11", "C-1187", ["boots", "sizing"], "The Ridgeline boots run half a size small. Can I swap them?"),
  ticket("T-303", "2026-06-24", "C-1203", ["shipping"], "My parcel tracking has not moved for three days."),
  ticket("T-304", "2026-07-03", "C-1234", ["tent", "weight"], "Trailhead 2 is too heavy for bikepacking. Do you sell anything lighter?"),
  ticket("T-305", "2026-07-15", "C-1042", ["payment"], "Checkout showed an error and I was not sure if I had paid."),
  ticket("T-306", "2026-07-28", "C-1310", ["stove"], "Which gas canister fits the camping stove?"),
  ticket("T-307", "2026-08-05", "C-1366", ["tent", "weight"], "At 2.1 kg the Trailhead 2 is a lot to carry on a bike tour."),
  ticket("T-308", "2026-08-12", "C-1401", ["tent", "setup"], "The tent went up easily, even in the wind."),
  ticket("T-309", "2026-08-30", "C-1415", ["boots", "care"], "How do I stop my boots soaking up water?"),
  ticket("T-310", "2026-09-04", "C-1458", ["shipping"], "Can you deliver to a PO box?"),
  ticket("T-311", "2026-09-13", "C-1466", ["tent", "weight"], "I bikepack most weekends and the Trailhead 2 is too heavy for it."),
  ticket("T-312", "2026-09-21", "C-1472", ["returns"], "I would like to send back a sleeping mat I have not used."),
  ticket("T-313", "2026-10-01", "C-1501", ["tent", "repair"], "A pole section split on my second trip. Is there a spare pole set?"),
  ticket("T-314", "2026-10-09", "C-1187", ["boots"], "Are the Ridgeline boots waterproof enough for snow?"),
  ticket("T-315", "2026-10-18", "C-1520", ["tent", "weight"], "Great tent, but too heavy and bulky to strap to my bike."),
  ticket("T-316", "2026-10-25", "C-1533", ["gift card"], "Can a gift card be turned back into money?"),
  ticket("T-317", "2026-11-01", "C-1544", ["payment"], "I was charged twice after a payment timeout."),
  ticket("T-318", "2026-11-07", "C-1550", ["torch"], "The head torch battery lasts far longer than I expected."),
  ticket("T-319", "2026-11-12", "C-1561", ["shipping"], "Do you ship to Norway yet?"),
  ticket("T-320", "2026-11-17", "C-1572", ["tent", "size"], "Is there a three-person version of the Trailhead 2?"),
];

export const WORLD: World = {
  today: TODAY,
  orders: ORDERS,
  products: PRODUCTS,
  tickets: TICKETS,
  refunds: [],
  outbox: [],
  escalations: [],
  memory: {},
  courier: { up: false },
};

export const orderById = (id: string, world: World = WORLD) => world.orders.find((o) => o.id === id);

export const orderTotal = (o: Order) => o.items.reduce((sum, item) => sum + item.price, 0);

/** Every customer the shop knows of. */
export const customerIds = (world: World) => new Set([...world.orders.map((o) => o.customer), ...world.tickets.map((t) => t.customer)]);
