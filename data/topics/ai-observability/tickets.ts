/**
 * Support tickets that quote request IDs from the traffic day: the request ID in an error body
 * (AI Application Engineering B3) is what leads support to the right log lines and trace. A test holds
 * every ID to the generated day, so changing the day's configuration shows up there first. The
 * customers are tenants' end users, described by kind. Import it only from lazily loaded code.
 */
export interface Ticket {
  id: string;
  tenant: string;
  /** When the customer says it happened, HH:MM (UTC). */
  time: string;
  requestId: string;
  text: string;
  /** Which incident it is about. */
  incident: "german-retrieval" | "loop" | "slowdown" | "wrong-refund";
}

export const TICKETS: readonly Ticket[] = [
  {
    id: "TK-1041",
    tenant: "t-gear",
    time: "07:10",
    requestId: "req_17riw665iq6k",
    text: "A customer asked in German how long they have to send boots back. The assistant said 14 days. Our policy says 30.",
    incident: "german-retrieval",
  },
  {
    id: "TK-1042",
    tenant: "t-bikes",
    time: "10:02",
    requestId: "req_5x6x87t0y74q",
    text: "Drafting a reply failed with “We couldn't write a reply just now”. The error showed this request ID.",
    incident: "slowdown",
  },
  {
    id: "TK-1043",
    tenant: "t-bikes",
    time: "14:32",
    requestId: "req_xpky81io5oo8",
    text: "Our order-status check failed at 14:32. The error said request req_xpky81io5oo8.",
    incident: "loop",
  },
  {
    id: "TK-1044",
    tenant: "t-acme",
    time: "17:20",
    requestId: "req_1gz91ryovg60",
    text: "The assistant said my refund for order A-10234 was done, but I haven't received anything.",
    incident: "wrong-refund",
  },
];

export const ticketById = (id: string) => TICKETS.find((t) => t.id === id)!;
