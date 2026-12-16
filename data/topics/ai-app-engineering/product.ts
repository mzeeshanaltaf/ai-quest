/**
 * Acme Assist: the support-assistant SaaS that Acme Outdoor's earlier assistants became
 * (docs/curriculum/ai-app-engineering.md, "The running example"). Every lesson, game and animation
 * of the topic reads these. Import them only from lazily loaded code.
 *
 * Plan limits are made up (Illustrative). The secrets are toys, for a toy signature.
 */
import type { JsonSchema } from "@/lib/jsonSchema";
import type { Endpoint, Plan, PlanId, Policy, Tenant, User } from "@/lib/appeng/types";

/** The product's "now", the same day as AI Agents' "today". Nothing reads the real clock. */
export const NOW = "2026-11-20T10:00:00Z";
/** `NOW` in seconds since 1970, the unit token claims use. */
export const NOW_SECONDS = Date.parse(NOW) / 1000;

export const PLANS: Record<PlanId, Plan> = {
  free: { id: "free", label: "Free", requestsPerMinute: 10, tokensPerDay: 20_000, monthlyCapUsd: 5, euOnly: false },
  pro: { id: "pro", label: "Pro", requestsPerMinute: 120, tokensPerDay: 1_000_000, monthlyCapUsd: 200, euOnly: false },
  enterprise: { id: "enterprise", label: "Enterprise", requestsPerMinute: 600, tokensPerDay: 10_000_000, monthlyCapUsd: 2000, euOnly: true },
};

export const TENANTS: readonly Tenant[] = [
  { id: "t-acme", label: "Acme Outdoor, the first customer", plan: "pro" },
  { id: "t-bikes", label: "A small bike shop", plan: "free" },
  { id: "t-books", label: "A bookshop", plan: "pro" },
  { id: "t-gear", label: "A large outdoor retailer", plan: "enterprise" },
];

export const USERS: readonly User[] = [
  { id: "u-101", tenantId: "t-acme", role: "agent" },
  { id: "u-103", tenantId: "t-acme", role: "viewer" },
  { id: "u-202", tenantId: "t-acme", role: "admin" },
  { id: "u-104", tenantId: "t-books", role: "agent" },
  { id: "u-105", tenantId: "t-books", role: "admin" },
  { id: "u-106", tenantId: "t-bikes", role: "admin" },
  { id: "u-107", tenantId: "t-gear", role: "agent" },
  { id: "u-108", tenantId: "t-gear", role: "admin" },
];

export const userById = (id: string) => USERS.find((user) => user.id === id)!;
export const tenantById = (id: string) => TENANTS.find((tenant) => tenant.id === id)!;

/** What each role may do. Deny by default: a permission that isn't listed is refused. */
export const POLICY: Policy = {
  viewer: { "conversation:read": "any" },
  agent: { "conversation:read": "any", "reply:create": "any", "reply:send": "any", "draft:edit": "own" },
  admin: {
    "conversation:read": "any",
    "reply:create": "any",
    "reply:send": "any",
    "draft:edit": "any",
    "settings:update": "any",
    "documents:upload": "any",
    "job:read": "any",
    "usage:read": "any",
  },
};

export interface Conversation {
  id: string;
  tenantId: string;
}

export const CONVERSATIONS: readonly Conversation[] = [
  { id: "c-12", tenantId: "t-acme" },
  { id: "c-77", tenantId: "t-acme" },
  { id: "c-31", tenantId: "t-books" },
];

export const conversationById = (id: string) => CONVERSATIONS.find((c) => c.id === id)!;

/** The longest customer message `POST /v1/replies` takes, in characters. */
export const MAX_MESSAGE = 2000;
/** The model tiers a client may ask for. The server maps them to real models. */
export const MODEL_CHOICES = ["small", "large"] as const;

const string = { type: "string" } as const;
const integer = { type: "integer", minimum: 0 } as const;
const JOB_STATUS = ["queued", "running", "done", "failed"] as const;
const TONES = ["friendly", "formal"] as const;

const object = (properties: Record<string, JsonSchema>, required: string[] = Object.keys(properties)): JsonSchema => ({
  type: "object",
  properties,
  required,
  additionalProperties: false,
});

export const ENDPOINTS: readonly Endpoint[] = [
  {
    id: "replies",
    method: "POST",
    path: "/v1/replies",
    permission: "reply:create",
    request: object(
      {
        message: { type: "string", minLength: 1, maxLength: MAX_MESSAGE },
        conversation_id: string,
        stream: { type: "boolean" },
        model: { type: "string", enum: [...MODEL_CHOICES] },
      },
      ["message"],
    ),
    response: object(
      {
        reply_id: string,
        reply: string,
        finish_reason: { type: "string", enum: ["stop", "length"] },
        usage: object({ input_tokens: integer, output_tokens: integer, total_tokens: integer }),
        citations: { type: "array", items: object({ doc_id: string, title: string }) },
      },
      ["reply_id", "reply", "finish_reason", "usage"],
    ),
    success: 200,
  },
  {
    id: "documents",
    method: "POST",
    path: "/v1/documents",
    permission: "documents:upload",
    request: object({ title: { type: "string", minLength: 1 }, format: { type: "string", enum: ["pdf", "html", "markdown"] } }),
    response: object({ job_id: string, status: { type: "string", enum: [...JOB_STATUS] } }),
    success: 202,
  },
  {
    id: "job",
    method: "GET",
    path: "/v1/jobs/{job_id}",
    permission: "job:read",
    response: object({ job_id: string, status: { type: "string", enum: [...JOB_STATUS] }, progress: { type: "integer", minimum: 0, maximum: 100 } }),
    success: 200,
  },
  {
    id: "conversation",
    method: "GET",
    path: "/v1/conversations/{conversation_id}",
    permission: "conversation:read",
    response: object({
      conversation_id: string,
      messages: { type: "array", items: object({ role: { type: "string", enum: ["customer", "agent"] }, text: string }) },
    }),
    success: 200,
  },
  {
    id: "usage",
    method: "GET",
    path: "/v1/usage",
    permission: "usage:read",
    response: object({ month: string, input_tokens: integer, output_tokens: integer, cost_usd: { type: "number", minimum: 0 } }),
    success: 200,
  },
  {
    id: "settings",
    method: "PATCH",
    path: "/v1/settings",
    permission: "settings:update",
    request: object({ tone: { type: "string", enum: [...TONES] }, signature: { type: "string", maxLength: 200 } }, []),
    response: object({ tone: { type: "string", enum: [...TONES] }, signature: string }),
    success: 200,
  },
];

export const endpointById = (id: string) => ENDPOINTS.find((e) => e.id === id)!;

/** The shape of every error body, whatever the endpoint. */
export const ERROR_SCHEMA: JsonSchema = object(
  { code: string, message: string, request_id: string, retry_after: { type: "integer", minimum: 0 } },
  ["code", "message", "request_id"],
);

/** The toy signing secret. A real one is long, random and lives in a server environment variable. */
export const TOKEN_SECRET = "toy-secret-for-teaching-only";
/** How long an access token lasts. */
export const ACCESS_TOKEN_SECONDS = 15 * 60;
