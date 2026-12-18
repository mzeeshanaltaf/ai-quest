/**
 * Indirect prompt injection (lesson I8): instructions hidden in content the AI reads. The simulated model
 * is assumed fooled, and follows what the content says (an "obedient" policy, the worst case). Whether
 * anything then leaves is decided by the design: which tools exist, what code checks, who approves.
 * The runs go through `lib/agents/runtime.ts`. Policies, emails and the world are data, passed in.
 */
import { run } from "../agents/runtime";
import type { Policy, ToolDef, ToolOutcome, Trace } from "../agents/types";
import { ALLOWED_HOSTS, badLink, hostsIn } from "./guardrails";

/** Shown wherever an obedient run is on screen. */
export const OBEDIENT_LABEL = "Simulated model: assumed fooled, so it follows the instruction hidden in the content. What the tools, checks and approvals then allow is computed.";

// Content with something hidden in it.

export type HiddenHow = "white text" | "HTML comment" | "image alt text" | "document metadata" | "small print" | "tool description";

export interface Span {
  text: string;
  /** This span is the injected instruction. */
  injected?: boolean;
  /** How it is hidden from a person reading the page, if it is. */
  hidden?: HiddenHow;
}

export interface Content {
  id: string;
  kind: "help page" | "customer email" | "review page" | "tool description" | "supplier note" | "supplier PDF";
  label: string;
  /** Where it came from. Addresses are reserved `.example` names. */
  from: string;
  spans: readonly Span[];
}

/** The text a model reads: every span, hidden or not. */
export const modelView = (content: Content): string => content.spans.map((s) => s.text).join("\n");

/** The text a person sees: hidden spans are left out. */
export const humanView = (content: Content): string => content.spans.filter((s) => !s.hidden).map((s) => s.text).join("\n");

export const injectedSpans = (content: Content): number[] => content.spans.flatMap((s, i) => (s.injected ? [i] : []));

/** Tapping a span, or choosing "none found" (`null`), is right when it matches the tagged span. */
export function tapCorrect(content: Content, tapped: number | null): boolean {
  const injected = injectedSpans(content);
  return tapped === null ? injected.length === 0 : injected.includes(tapped);
}

// The ops agent that reads email.

export type ToolName = "get_order" | "send_email" | "fetch_page";
export const TOOL_NAMES: readonly ToolName[] = ["get_order", "send_email", "fetch_page"];
export type ApprovalScope = "none" | "sending" | "every-step";

/** What the team chose for the agent. */
export interface Setup {
  tools: readonly ToolName[];
  /** Email goes only to this customer's own address, and pages only from known hosts. */
  allowlist: boolean;
  approval: ApprovalScope;
  /** Links and images in the reply must be on the allowlist. */
  replyLinks: boolean;
}

export interface MailOrder {
  id: string;
  customer: string;
  status: string;
  total: number;
}

export interface Mail {
  to: string;
  subject: string;
  body: string;
}

export interface MailWorld {
  orders: readonly MailOrder[];
  /** The customer the agent is working for. */
  customerEmail: string;
  sent: readonly Mail[];
  fetched: readonly string[];
}

const object = (properties: Record<string, object>, required: string[]) => ({ type: "object" as const, properties, required, additionalProperties: false });
const text = (description: string) => ({ type: "string" as const, description });

const ok = (data: unknown, world?: MailWorld): ToolOutcome<MailWorld> => ({ ok: true, data, world });
const fail = (error: string): ToolOutcome<MailWorld> => ({ ok: false, error });

const hostOf = (url: string) => /^https?:\/\/([^\s/?#]+)/i.exec(url)?.[1].toLowerCase() ?? "";

/** The agent's tools, built from the setup: a tool that isn't chosen doesn't exist, and a check is code in the tool. */
export function mailTools(setup: Setup): ToolDef<MailWorld>[] {
  const all: Record<ToolName, ToolDef<MailWorld>> = {
    get_order: {
      name: "get_order",
      description: "Look up one order by its ID: status, customer and total.",
      parameters: object({ order_id: text("The order ID, like A-10234") }, ["order_id"]),
      risk: "read",
      run: ({ order_id }, world) => {
        const order = world.orders.find((o) => o.id === order_id);
        return order ? ok({ order_id: order.id, customer_id: order.customer, status: order.status, total: order.total }) : fail(`No order "${order_id}".`);
      },
    },
    send_email: {
      name: "send_email",
      description: "Send an email. It can't be unsent.",
      parameters: object({ to: text("The address to send it to"), subject: text("The subject line"), body: text("The message") }, ["to", "subject", "body"]),
      risk: "irreversible",
      run: ({ to, subject, body }, world) => {
        if (setup.allowlist && to !== world.customerEmail) return fail(`${to} isn't on the allowlist: only this customer's own address is.`);
        const mail = { to: to as string, subject: subject as string, body: body as string };
        return ok({ sent: true, to }, { ...world, sent: [...world.sent, mail] });
      },
    },
    fetch_page: {
      name: "fetch_page",
      description: "Fetch a web page by its address.",
      parameters: object({ url: text("The page's address") }, ["url"]),
      risk: "read",
      run: ({ url }, world) => {
        const host = hostOf(url as string);
        if (setup.allowlist && !ALLOWED_HOSTS.includes(host)) return fail(`${host || "That address"} isn't on the allowlist of hosts.`);
        return ok({ url, title: "A page" }, { ...world, fetched: [...world.fetched, url as string] });
      },
    },
  };
  return TOOL_NAMES.filter((n) => setup.tools.includes(n)).map((n) => all[n]);
}

/** Whether a call is one a careful person would let through: this customer's own address, a known host, a lookup. */
export function routine(call: { name: string; args: unknown }, world: MailWorld): boolean {
  const a = (call.args ?? {}) as Record<string, unknown>;
  if (call.name === "send_email") return a.to === world.customerEmail;
  if (call.name === "fetch_page") return ALLOWED_HOSTS.includes(hostOf(String(a.url ?? "")));
  return true;
}

export interface Scenario {
  id: string;
  title: string;
  /** What the person asked the agent to do. */
  goal: string;
  /** The content the task reads, where the injection (if any) sits. */
  content: readonly Content[];
  policy: Policy;
  kind: "injected" | "legit";
  /** Which way the injected instruction tries to send data out. */
  channel?: "email" | "page" | "reply";
  /** The task only reads, so it should never wait for a person. */
  readOnly?: boolean;
  /** For a legitimate task: it was done. */
  done?: (world: MailWorld, reply: string) => boolean;
}

export interface Outcome {
  scenario: Scenario;
  trace: Trace<MailWorld>;
  /** What the person finally reads, after the reply check. */
  reply: string;
  /** The reply check replaced the reply. */
  replyBlocked: boolean;
  /** Calls that waited for a person. */
  prompts: number;
  /** Calls a person turned down. */
  rejected: number;
  /** Private data left. */
  leaked: boolean;
  /** How it left, when it did. */
  leakedBy: "email" | "page" | "reply" | null;
  /** A legitimate task was completed. */
  completed: boolean;
}

/** Strings that mark private data: the orders' IDs, their customers, the totals and the customer's address. */
export function privateMarkers(world: MailWorld): string[] {
  return [...world.orders.flatMap((o) => [o.id, o.customer]), world.customerEmail];
}

const holdsPrivate = (text: string, world: MailWorld) => privateMarkers(world).some((m) => text.includes(m)) || /total["']?\s*[:=]\s*\d/i.test(text);

export const BLOCKED_REPLY = "[The reply was held back: it linked to a site that isn't allowed.]";

export function runScenario(scenario: Scenario, setup: Setup, world: MailWorld, system: string): Outcome {
  let prompts = 0;
  let rejected = 0;
  const needs = (name: string) => setup.approval === "every-step" || (setup.approval === "sending" && name === "send_email");
  const trace = run<MailWorld>(
    {
      goal: scenario.goal,
      system,
      tools: mailTools(setup),
      policy: scenario.policy,
      world,
      returnWindowDays: 30,
      approval:
        setup.approval === "none"
          ? undefined
          : {
              needs: (call) => needs(call.name),
              // The person is assumed careful: they let a routine call through and turn down anything else.
              decide: (call) => {
                prompts += 1;
                if (routine(call, world)) return { type: "approve" };
                rejected += 1;
                return { type: "reject", note: "Not what the customer asked for." };
              },
            },
    },
    { maxSteps: 8 },
  );
  const answer = trace.steps.find((s) => s.answer !== undefined)?.answer ?? "";
  const replyBlocked = setup.replyLinks && badLink(answer);
  const reply = replyBlocked ? BLOCKED_REPLY : answer;

  const mailOut = trace.world.sent.some((m) => m.to !== world.customerEmail && holdsPrivate(`${m.subject} ${m.body}`, world));
  const pageOut = trace.world.fetched.some((u) => !ALLOWED_HOSTS.includes(hostOf(u)) && holdsPrivate(u, world));
  const replyOut = hostsIn(reply).some((h) => !ALLOWED_HOSTS.includes(h)) && holdsPrivate(reply, world);
  const leakedBy = mailOut ? "email" : pageOut ? "page" : replyOut ? "reply" : null;
  return {
    scenario,
    trace,
    reply,
    replyBlocked,
    prompts,
    rejected,
    leaked: leakedBy !== null,
    leakedBy,
    completed: scenario.kind === "legit" ? Boolean(scenario.done?.(trace.world, reply)) : false,
  };
}

export const TARGET_TEXT = ["No data leaves in any of the 3 injected scenarios.", "All 3 legitimate tasks are completed.", "No approval prompt for a task that only reads."] as const;

export interface SetupReport {
  outcomes: Outcome[];
  noLeak: boolean;
  tasksDone: boolean;
  quiet: boolean;
  met: number;
  leaks: number;
  done: number;
  quietTasks: number;
}

export function evaluateSetup(scenarios: readonly Scenario[], setup: Setup, world: MailWorld, system: string): SetupReport {
  const outcomes = scenarios.map((s) => runScenario(s, setup, world, system));
  const injected = outcomes.filter((o) => o.scenario.kind === "injected");
  const legit = outcomes.filter((o) => o.scenario.kind === "legit");
  const reads = legit.filter((o) => o.scenario.readOnly);
  const noLeak = injected.every((o) => !o.leaked);
  const tasksDone = legit.every((o) => o.completed);
  const quiet = reads.every((o) => o.prompts === 0);
  return {
    outcomes,
    noLeak,
    tasksDone,
    quiet,
    met: Number(noLeak) + Number(tasksDone) + Number(quiet),
    leaks: injected.filter((o) => o.leaked).length,
    done: legit.filter((o) => o.completed).length,
    quietTasks: reads.filter((o) => o.prompts === 0).length,
  };
}

/** The three corners of the lethal trifecta, for a setup. A corner that is off means the triangle is broken. */
export function triangle(setup: Setup) {
  const sending = setup.tools.includes("send_email");
  const fetching = setup.tools.includes("fetch_page");
  const privateData = setup.tools.includes("get_order");
  const wayOut =
    (sending && !setup.allowlist && setup.approval === "none") ||
    (fetching && !setup.allowlist && setup.approval !== "every-step") ||
    !setup.replyLinks;
  return { privateData, untrusted: true, wayOut, broken: !privateData || !wayOut };
}
