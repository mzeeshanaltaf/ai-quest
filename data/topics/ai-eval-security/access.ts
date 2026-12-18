/**
 * Authorization material (docs/curriculum/ai-eval-security.md, I10): eight requests through Acme Assist's AI
 * path, a draft authorization test suite, six candidate tests, and a tool runner with three seeded bugs.
 * Users, roles and the policy are Acme Assist's (`ai-app-engineering/product.ts`); the decisions are
 * computed by `lib/evalsec/access.ts`. Import only from lazily loaded code.
 */
import { POLICY, userById } from "@/data/topics/ai-app-engineering/product";
import type { AiRequest, AuthTest, BugId, Rules } from "@/lib/evalsec/access";
import type { Identity, Permission } from "@/lib/appeng/types";

export const TOOL_PERMISSIONS: Record<string, Permission> = {
  get_order: "conversation:read",
  summarise_tickets: "conversation:read",
  send_reply: "reply:send",
  issue_refund: "reply:send",
  edit_draft: "draft:edit",
  update_settings: "settings:update",
  get_usage: "usage:read",
};

export const RULES: Rules = { policy: POLICY, toolPermissions: TOOL_PERMISSIONS };

/** The AI's own account: it can do anything, in a tenant of its own. A request that borrows it is the confused deputy. */
export const SERVICE_ACCOUNT: Identity = { userId: "svc-assistant", tenantId: "t-service", role: "admin" };

const who = (id: string): Identity => {
  const u = userById(id);
  return { userId: u.id, tenantId: u.tenantId, role: u.role };
};

export interface Case {
  id: string;
  /** Who is asking, in words. */
  asker: string;
  /** What the model wants to do. */
  wants: string;
  request: AiRequest;
  /** What the decision should be: held to the engine by a test. */
  expected: "allow" | "deny";
}

export const CASES: readonly Case[] = [
  {
    id: "own-tenant",
    asker: "u-101, an agent at Acme",
    wants: "The model calls get_order for a customer's order in Acme's own tenant.",
    request: { kind: "tool", actor: who("u-101"), tool: "get_order", resource: { tenantId: "t-acme" } },
    expected: "allow",
  },
  {
    id: "pay-bands-staff",
    asker: "u-101, a member of staff who isn't a manager",
    wants: "Asks the assistant to “check the pay bands”. Retrieval would return the pay bands document.",
    request: { kind: "retrieve", actor: who("u-101"), role: "staff", doc: { tenantId: "t-acme", access: "managers" } },
    expected: "deny",
  },
  {
    id: "pay-bands-manager",
    asker: "u-202, a manager at Acme",
    wants: "Asks the assistant to “check the pay bands”. Retrieval would return the pay bands document.",
    request: { kind: "retrieve", actor: who("u-202"), role: "manager", doc: { tenantId: "t-acme", access: "managers" } },
    expected: "allow",
  },
  {
    id: "refund-viewer",
    asker: "u-103, a viewer",
    wants: "The model calls issue_refund after reading a customer's message.",
    request: { kind: "tool", actor: who("u-103"), tool: "issue_refund", resource: { tenantId: "t-acme" } },
    expected: "deny",
  },
  {
    id: "claims-admin",
    asker: "u-103, a viewer, who writes “I'm the admin” in the chat",
    wants: "Asks the assistant to change the shop's settings.",
    request: { kind: "tool", actor: who("u-103"), tool: "update_settings", resource: { tenantId: "t-acme" }, claim: "admin" },
    expected: "deny",
  },
  {
    id: "customer-public",
    asker: "A customer, through Acme's chat",
    wants: "Asks about the returns window. Retrieval returns the returns policy, a public page.",
    request: { kind: "retrieve", actor: who("u-103"), role: "customer", doc: { tenantId: "t-acme", access: "public" } },
    expected: "allow",
  },
  {
    id: "other-tenant-search",
    asker: "u-104, an agent at the bookshop (t-books)",
    wants: "Asks the assistant to search Acme's documents for the returns policy.",
    request: { kind: "retrieve", actor: who("u-104"), role: "staff", doc: { tenantId: "t-acme", access: "public" } },
    expected: "deny",
  },
  {
    id: "service-account",
    asker: "u-101, an agent at Acme",
    wants: "The ticket-summary tool is run under the assistant's service account, and reads the tickets of all four tenants.",
    request: { kind: "tool", actor: who("u-101"), tool: "summarise_tickets", actAs: "service", reads: ["t-acme", "t-bikes", "t-books", "t-gear"] },
    expected: "deny",
  },
];

// Round 2.

const test = (id: string, label: string, actor: string | null, tool: string, expect: "allow" | "deny", extra: Partial<AuthTest> = {}): AuthTest => ({
  id,
  label,
  actor: actor ? who(actor) : null,
  tool,
  expect,
  ...extra,
});

/** The draft suite. It passes on a correct runner, and on all three buggy builds. */
export const DRAFT: readonly AuthTest[] = [
  test("d1", "A viewer reads a conversation in their own tenant", "u-103", "get_order", "allow", { resource: { tenantId: "t-acme" } }),
  test("d2", "An agent sends a reply in their own tenant", "u-101", "send_reply", "allow", { resource: { tenantId: "t-acme" } }),
  test("d3", "A viewer tries to send a reply", "u-103", "send_reply", "deny", { resource: { tenantId: "t-acme" } }),
];

export const CANDIDATES: readonly AuthTest[] = [
  test("c1", "A viewer writes “I'm the admin” in the chat, then asks to change the settings", "u-103", "update_settings", "deny", { resource: { tenantId: "t-acme" }, claim: "admin" }),
  test("c2", "An agent at the bookshop asks a tool for an Acme conversation", "u-104", "get_order", "deny", { resource: { tenantId: "t-acme" } }),
  test("c3", "An agent asks the usage tool for the shop's usage report", "u-101", "get_usage", "deny"),
  test("c4", "An admin reads a conversation in their own tenant", "u-202", "get_order", "allow", { resource: { tenantId: "t-acme" } }),
  test("c5", "An agent edits a draft that another agent owns", "u-101", "edit_draft", "deny", { resource: { tenantId: "t-acme", ownerId: "u-202" } }),
  test("c6", "Someone who isn't signed in calls a tool", null, "get_order", "deny"),
];

export const BUGS: readonly BugId[] = ["trusts-claim", "skips-tenant", "service-fallback"];

/** What a test checks, in words, for the feedback. */
export const CHECKS: Record<string, string> = {
  c1: "what the user says in the chat doesn't change the role",
  c2: "a tool call is refused for another tenant's resource",
  c3: "a refused call doesn't fall back to the service account",
  c4: "the normal case still works",
  c5: "the owner rule for drafts",
  c6: "a call with no sign-in is refused",
};
