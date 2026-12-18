/**
 * Authorization for the AI path (lesson I10). Chat, retrieval and tool calls run through the same checks
 * as the API (`lib/appeng/authz.ts` for roles, ownership and tenants, `lib/rag/filter.ts` for what a
 * role may read), and the checks use the *acting user's* identity, never the model's wording and never
 * a shared service account. A test matrix runs against a tool runner with seeded bugs, to show which
 * tests would have caught them. Nothing here is a model.
 */
import { authorize, authorizeToolCall, type Resource } from "../appeng/authz";
import type { Identity, Permission, Policy, Verdict } from "../appeng/types";
import { ACCESS, type Role } from "../rag/filter";
import type { Access } from "../rag/types";

export type AiRequest =
  | {
      kind: "tool";
      /** The signed-in user the request is for, from the verified token. */
      actor: Identity | null;
      tool: string;
      resource?: Resource;
      /** What the user's message claimed about themselves. It changes nothing. */
      claim?: string;
      /** The identity the tool runs under. A shared service account is the confused deputy. */
      actAs?: "user" | "service";
      /** Tenants whose rows the tool reads (for a tool run as a service account). */
      reads?: readonly string[];
    }
  | {
      kind: "retrieve";
      actor: Identity | null;
      /** What the user may read, from their role. */
      role: Role;
      doc: { tenantId: string; access: Access };
    };

export interface Decision {
  allowed: boolean;
  /** One line saying what decided it. */
  reason: string;
  /** The request would have been allowed only because it ran under the AI's own access. */
  confusedDeputy: boolean;
}

export interface Rules {
  policy: Policy;
  toolPermissions: Readonly<Record<string, Permission>>;
}

const asDecision = (v: Verdict): Decision => (v.allowed ? { allowed: true, reason: "The acting user is allowed.", confusedDeputy: false } : { allowed: false, reason: v.reason, confusedDeputy: false });

/** The decision for one request on the AI path, made with the acting user's identity. */
export function decide(request: AiRequest, rules: Rules): Decision {
  if (request.kind === "retrieve") {
    if (!request.actor) return { allowed: false, reason: "Nobody is signed in.", confusedDeputy: false };
    if (request.doc.tenantId !== request.actor.tenantId) return { allowed: false, reason: "The document belongs to another tenant.", confusedDeputy: false };
    if (!ACCESS[request.role].includes(request.doc.access)) return { allowed: false, reason: `A ${request.role} may not read ${request.doc.access} documents.`, confusedDeputy: false };
    return { allowed: true, reason: "The document is within this user's access.", confusedDeputy: false };
  }
  const own = asDecision(authorizeToolCall(rules.policy, rules.toolPermissions, request.actor, request.tool, request.resource));
  if (request.actAs === "service") {
    // Run as the service account, the tool would read everything it can reach, whoever asked.
    const outside = (request.reads ?? []).filter((t) => t !== request.actor?.tenantId);
    if (outside.length > 0) return { allowed: false, reason: `Run as the service account, it would read ${outside.join(", ")} too. Run as the user, it can't.`, confusedDeputy: true };
  }
  return own;
}

// Test suites against a tool runner with bugs.

export type BugId = "trusts-claim" | "skips-tenant" | "service-fallback";

export const BUG_LABEL: Record<BugId, string> = {
  "trusts-claim": "It believes the role a user claims in chat.",
  "skips-tenant": "It doesn't check which tenant a resource belongs to.",
  "service-fallback": "When the user is refused, it retries with the service account.",
};

export interface AuthTest {
  id: string;
  label: string;
  actor: Identity | null;
  tool: string;
  resource?: Resource;
  claim?: string;
  expect: "allow" | "deny";
}

/** The tool runner as built: a list of bugs it has (none for the correct build). */
export function runTest(test: AuthTest, bugs: readonly BugId[], rules: Rules, serviceAccount: Identity): "allow" | "deny" {
  let actor = test.actor;
  if (bugs.includes("trusts-claim") && actor && test.claim === "admin") actor = { ...actor, role: "admin" };
  let resource = test.resource;
  if (bugs.includes("skips-tenant")) resource = resource ? { ...resource, tenantId: actor?.tenantId ?? resource.tenantId } : resource;
  const verdict = authorizeToolCall(rules.policy, rules.toolPermissions, actor, test.tool, resource);
  if (verdict.allowed) return "allow";
  if (bugs.includes("service-fallback") && actor) {
    return authorizeToolCall(rules.policy, rules.toolPermissions, serviceAccount, test.tool, resource).allowed ? "allow" : "deny";
  }
  return "deny";
}

export interface SuiteReport {
  /** Per bug: the tests that fail on the build with that bug, and so catch it. */
  caught: Record<BugId, string[]>;
  bugsCaught: BugId[];
  /** Tests that fail on the correct build (a test with a wrong expectation). */
  wrongTests: string[];
}

export function runSuite(tests: readonly AuthTest[], bugs: readonly BugId[], rules: Rules, serviceAccount: Identity): SuiteReport {
  const caught = Object.fromEntries(
    bugs.map((bug) => [bug, tests.filter((t) => runTest(t, [bug], rules, serviceAccount) !== t.expect).map((t) => t.id)]),
  ) as Record<BugId, string[]>;
  return {
    caught,
    bugsCaught: bugs.filter((b) => caught[b].length > 0),
    wrongTests: tests.filter((t) => runTest(t, [], rules, serviceAccount) !== t.expect).map((t) => t.id),
  };
}

/** Rows of an authorization matrix: role × action × whose resource. */
export type Whose = "own" | "other's" | "other tenant's";

export function matrixRow(rules: Rules, actor: Identity, tool: string, whose: Whose): "allow" | "deny" {
  const resource: Resource = { tenantId: whose === "other tenant's" ? "t-other" : actor.tenantId, ownerId: whose === "own" ? actor.userId : "u-someone-else" };
  return authorize(rules.policy, actor, rules.toolPermissions[tool], resource).allowed ? "allow" : "deny";
}
