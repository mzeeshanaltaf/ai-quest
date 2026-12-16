/** One-line readings of a tool call and its result, for traces on screen. Built from the real data. */
import type { ToolRequest, ToolResult } from "@/lib/agents/types";

export function callText({ name, args }: ToolRequest): string {
  const entries = typeof args === "object" && args !== null ? Object.entries(args) : [];
  return `${name}(${entries.map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join(", ")})`;
}

const stockText = (stock: Record<string, number>) =>
  Object.entries(stock)
    .map(([warehouse, units]) => `${warehouse} ${units}`)
    .join(", ");

const quote = (text: string, length = 90) => `“${text.length > length ? `${text.slice(0, length).trimEnd()}…` : text}”`;

type Data = Record<string, never>;

export function resultText(result: ToolResult): string {
  if (!result.ok) return result.content;
  const data = result.data as Data;
  switch (result.name) {
    case "get_order": {
      const d = data as unknown as {
        status: string;
        delivered_at: string | null;
        total: number;
        items: { name: string; returned: boolean }[];
      };
      const items = d.items.map((i) => (i.returned ? `${i.name} (returned)` : i.name)).join(", ");
      return `${items}, $${d.total}, ${d.delivered_at ? `delivered ${d.delivered_at}` : d.status}`;
    }
    case "calculate": {
      const d = data as unknown as { result: number; unit: string };
      return d.unit === "days" ? `${d.result} days` : String(d.result);
    }
    case "check_stock": {
      const d = data as unknown as { warehouse?: string; units?: number; stock?: Record<string, number> };
      return d.stock ? stockText(d.stock) : `${d.warehouse} ${d.units}`;
    }
    case "search_help": {
      const d = data as unknown as { results: { title: string; text: string }[] };
      return d.results.length ? `${d.results[0].title}: ${quote(d.results[0].text)}` : "No help page matches.";
    }
    case "search_tickets": {
      const d = data as unknown as { results: { text: string }[] };
      if (!d.results.length) return "No ticket matches.";
      return `${d.results.length} tickets, the first: ${quote(d.results[0].text, 70)}`;
    }
    case "issue_refund": {
      const d = data as unknown as { amount: number; refund_id: string };
      return `Refund ${d.refund_id} paid: $${d.amount}`;
    }
    case "send_email": {
      const d = data as unknown as { customer_id: string };
      return `Email sent to ${d.customer_id}`;
    }
    case "escalate_to_human": {
      const d = data as unknown as { case_id: string };
      return `Case ${d.case_id} opened for a person`;
    }
    default:
      return result.content;
  }
}
