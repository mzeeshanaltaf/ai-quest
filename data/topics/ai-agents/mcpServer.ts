/**
 * Acme's MCP server (lessons A14 and A15): the ops agent's tools, three resources and two prompts,
 * run by `lib/agents/mcp.ts`. Import it only from lazily loaded code.
 */
import { ACME } from "@/data/scenarios/acme";
import type { McpTool, ServerDef } from "@/lib/agents/mcp";
import { executeCall } from "@/lib/agents/tools";
import { toolsNamed, type OpsTool } from "./tools";
import { WORLD } from "./world";

/** An ops-agent tool as an MCP tool. Each call runs on the world as it stands: nothing is kept. */
const expose = (tool: OpsTool): McpTool => ({
  name: tool.name,
  description: tool.description,
  inputSchema: tool.parameters,
  annotations:
    tool.risk === "read" ? { readOnlyHint: true } : { readOnlyHint: false, destructiveHint: tool.risk === "irreversible" },
  run: (args) => {
    const { result } = executeCall([tool], { id: "mcp", name: tool.name, args }, WORLD);
    return { text: result.content, isError: !result.ok };
  },
});

export const RETURNS_URI = "acme://policies/returns";
export const SHIPPING_URI = "acme://policies/shipping";
export const CATALOGUE_URI = "acme://catalogue/current";

export const ACME_SERVER: ServerDef = {
  info: { name: "acme-ops", version: "1.0.0" },
  tools: toolsNamed("check_stock", "search_help", "issue_refund", "send_email").map(expose),
  resources: [
    {
      uri: RETURNS_URI,
      name: "Returns policy",
      mimeType: "text/markdown",
      text: `Return an item within ${ACME.returnWindowDays} days of delivery. Refunds over $${ACME.refundApprovalLimit} need a person's approval. Gift cards are not refunded.`,
    },
    {
      uri: SHIPPING_URI,
      name: "Shipping policy",
      mimeType: "text/markdown",
      text: `We ship to ${ACME.shipsTo.join(" and ")} only.`,
    },
    {
      uri: CATALOGUE_URI,
      name: "Product catalogue",
      mimeType: "application/json",
      text: JSON.stringify(Object.entries(WORLD.products).map(([sku, p]) => ({ sku, name: p.name }))),
    },
  ],
  prompts: [
    {
      name: "draft-reply",
      description: "Draft a reply to a complaint.",
      arguments: [{ name: "tone", required: true }],
      render: ({ tone }) => `Draft a ${tone} reply to this complaint. Follow Acme's returns policy.`,
    },
    {
      name: "weekly-refunds",
      description: "Summarise this week's refunds.",
      arguments: [],
      render: () => "Summarise this week's refunds as a short table.",
    },
  ],
};

export type CapabilityId =
  | "refund"
  | "returns-text"
  | "draft-reply"
  | "help-search"
  | "catalogue"
  | "weekly-summary"
  | "email"
  | "shipping-page";

export interface AcmeCapability {
  id: CapabilityId;
  text: string;
  /** Its name or URI on the server. */
  on: string;
  userStarts?: boolean;
  addressableData?: boolean;
  why: string;
}

export const CAPABILITIES: readonly AcmeCapability[] = [
  { id: "refund", text: "Issue a refund", on: "issue_refund", why: "It does something, with inputs the model fills in. A tool, and one that needs approval." },
  {
    id: "returns-text",
    text: "The text of the returns policy",
    on: RETURNS_URI,
    addressableData: true,
    why: "Data with a stable address, to read. A resource.",
  },
  {
    id: "draft-reply",
    text: "A “draft a reply to a complaint” template with a tone argument",
    on: "draft-reply",
    userStarts: true,
    why: "A reusable template a person picks. A prompt.",
  },
  { id: "help-search", text: "Search the help centre for a query", on: "search_help", why: "It computes results from an input the model writes. A tool." },
  { id: "catalogue", text: "The current product catalogue file", on: CATALOGUE_URI, addressableData: true, why: "A file with an address. A resource." },
  {
    id: "weekly-summary",
    text: "A “weekly refunds summary” task that staff start from a menu",
    on: "weekly-refunds",
    userStarts: true,
    why: "A person starts it from a menu. A prompt.",
  },
  { id: "email", text: "Send an email", on: "send_email", why: "An action in the outside world. A tool, and one that needs approval." },
  { id: "shipping-page", text: "The shipping policy page", on: SHIPPING_URI, addressableData: true, why: "A page to read, with an address. A resource." },
];
