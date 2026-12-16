/**
 * What a caller may do (lesson B5): roles give permissions, the tenant and sometimes the owner must
 * match, and whatever isn't granted is refused. It reads the verified identity only. Nothing a user
 * or a model says can change it.
 */
import type { Identity, Permission, Policy, Verdict } from "./types";

export interface Resource {
  tenantId: string;
  ownerId?: string;
}

const deny = (status: 401 | 403 | 404, reason: string): Verdict => ({ allowed: false, status, reason });

export function authorize(policy: Policy, actor: Identity | null, permission: Permission, resource?: Resource): Verdict {
  if (!actor) return deny(401, "Nobody is signed in.");
  // Another tenant's things don't exist as far as this caller is concerned: a 403 would confirm they do.
  if (resource && resource.tenantId !== actor.tenantId) return deny(404, "It belongs to another tenant.");
  const grant = policy[actor.role]?.[permission];
  if (!grant) return deny(403, `The ${actor.role} role doesn't have ${permission}.`);
  if (grant === "own" && resource?.ownerId !== actor.userId) return deny(403, "Only its owner may do that.");
  return { allowed: true };
}

/**
 * A tool call an agent makes on someone's behalf: it gets that person's permissions, whatever the
 * model asked for and whatever tools the agent has.
 */
export function authorizeToolCall(
  policy: Policy,
  toolPermissions: Readonly<Record<string, Permission>>,
  actingFor: Identity | null,
  tool: string,
  resource?: Resource,
): Verdict {
  const permission = Object.hasOwn(toolPermissions, tool) ? toolPermissions[tool] : undefined;
  if (!permission) return deny(403, `There is no permission for a tool called ${tool}.`);
  return authorize(policy, actingFor, permission, resource);
}
