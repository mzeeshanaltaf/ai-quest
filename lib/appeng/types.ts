/**
 * The shapes of the product engine (docs/curriculum/ai-app-engineering.md, "The product engine").
 * The engine is pure and imports no product data: tenants, users and endpoints are passed in.
 */
import type { JsonSchema } from "../jsonSchema";

export type PlanId = "free" | "pro" | "enterprise";

export interface Plan {
  id: PlanId;
  label: string;
  requestsPerMinute: number;
  tokensPerDay: number;
  monthlyCapUsd: number;
  /** Only models hosted in the EU may see this tenant's data. */
  euOnly: boolean;
}

export interface Tenant {
  id: string;
  /** What kind of business it is. Only Acme has a name. */
  label: string;
  plan: PlanId;
}

export type Role = "viewer" | "agent" | "admin";

export interface User {
  id: string;
  tenantId: string;
  role: Role;
}

export type Permission =
  | "conversation:read"
  | "reply:create"
  | "reply:send"
  | "draft:edit"
  | "settings:update"
  | "documents:upload"
  | "job:read"
  | "usage:read";

/** `any` item of the user's own tenant, or only the user's `own`. Anything not listed is denied. */
export type Grant = "any" | "own";

export type Policy = Readonly<Record<Role, Readonly<Partial<Record<Permission, Grant>>>>>;

export type Method = "GET" | "POST" | "PATCH";

export interface Endpoint {
  id: string;
  method: Method;
  path: string;
  permission: Permission;
  /** The body the client may send. Absent for a `GET`. */
  request?: JsonSchema;
  response: JsonSchema;
  /** The status of a successful call. */
  success: 200 | 202;
}

/** Who a request comes from, taken from its verified credential and never from its body. */
export interface Identity {
  userId: string;
  tenantId: string;
  role: Role;
}

export interface ApiRequest {
  /** The `Authorization` header's value, if there is one. */
  authorization?: string;
  body?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
  /** Response headers, when a stage sets any (a `429` sets `Retry-After`). */
  headers?: Record<string, string>;
}

export type Verdict = { allowed: true } | { allowed: false; status: 401 | 403 | 404; reason: string };
