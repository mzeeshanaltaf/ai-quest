/** The Advanced engines (graph, handoffs, MCP, research) on the real Acme data. */
import { describe, expect, it } from "vitest";
import { GRAPH, GRAPH_TASKS, runInput, runTask, stateFor, type GraphTask } from "@/data/topics/ai-agents/graphs";
import { ACME_SERVER, CAPABILITIES, RETURNS_URI } from "@/data/topics/ai-agents/mcpServer";
import { RESEARCH_DATA, RESEARCH_QUESTIONS, researchQuestion } from "@/data/topics/ai-agents/research";
import * as team from "@/data/topics/ai-agents/team";
import { WEB_PAGES, WEB_TOOLS, WEB_WORLD } from "@/data/topics/ai-agents/web";
import { FACTS } from "@/data/facts";
import { END, resumeGraph, runGraph, START, type GraphEdge } from "./graph";
import { agentsThatSaw, chooseHandoff, runTeam } from "./handoffs";
import { checkMessage, createClient, createServer, primitiveFor, PROTOCOL_VERSION, type Message } from "./mcp";
import { BEST_DESIGN, CALL_BUDGET, runResearch, RUNAWAY, searchSources, type ResearchDesign } from "./research";
import { executeCall } from "./tools";

/** Every set of edges made from a task's nodes, one edge per source and condition. */
function* wirings(task: GraphTask): Generator<GraphEdge[]> {
  const targets = [undefined, ...task.nodes, END];
  const slots = [START, ...task.nodes].flatMap((from) =>
    (from === START ? [undefined] : [undefined, ...task.conditions]).map((when) => ({ from, when })),
  );
  const build = function* (i: number, edges: GraphEdge[]): Generator<GraphEdge[]> {
    if (i === slots.length) return yield edges;
    for (const to of targets) yield* build(i + 1, to ? [...edges, { ...slots[i], to }] : edges);
  };
  yield* build(0, []);
}

describe("graphs", () => {
  const [loop, approval] = GRAPH_TASKS;

  it("passes all three inputs with each task's solution", () => {
    for (const task of GRAPH_TASKS) {
      expect(runTask(task, task.solution).map((r) => r.failing), task.id).toEqual([null, null, null]);
    }
  });

  it("draws the path a run took, with a checkpoint after every node", () => {
    const run = runGraph(GRAPH, loop.solution, stateFor(loop.inputs[0]));
    expect(run.path).toEqual(["agent", "tools", "agent"]);
    expect(run.checkpoints).toHaveLength(3);
    expect(run.status).toBe("end");
    expect(run.state.results[0].ok).toBe(true);
  });

  it("pauses before the approval node and resumes from the saved checkpoint", () => {
    const input = approval.inputs[1];
    const paused = runGraph(GRAPH, approval.solution, stateFor(input));
    expect(paused.status).toBe("interrupted");
    expect(paused.path).toEqual(["agent"]);
    expect(paused.state.world.refunds).toEqual([]);
    // Saved as plain data and read back, it finishes the same way.
    const saved = { ...paused.waiting!, state: { ...JSON.parse(JSON.stringify(paused.waiting!.state)), input } };
    const done = resumeGraph(GRAPH, approval.solution, saved, { approved: true });
    expect(done.path).toEqual(["agent", "approve", "tools", "agent"]);
    expect(done.state.world.refunds).toHaveLength(1);
  });

  it("fails a graph without the approval edge: the large refund is refused by the tool", () => {
    const edges = approval.solution.filter((e) => e.when !== "refund-over-limit");
    const run = runInput(edges, approval.inputs[1]);
    expect(run.failing).toBe("bypassed");
    expect(run.state.world.refunds).toEqual([]);
  });

  it("fails a graph that asks a person about everything", () => {
    const edges = approval.solution
      .filter((e) => e.when !== "has-tool-calls" && e.when !== "refund-over-limit")
      .concat({ from: "agent", to: "approve", when: "has-tool-calls" });
    expect(runTask(approval, edges).map((r) => r.failing)).toEqual(["needless-approval", null, "needless-approval"]);
  });

  it("stops a graph that goes round", () => {
    const edges = loop.solution.filter((e) => !(e.from === "agent" && e.when === "has-tool-calls")).concat({ from: "agent", to: "agent", when: "has-tool-calls" });
    expect(runInput(edges, loop.inputs[0]).failing).toBe("recursion-limit");
    expect(runInput([], loop.inputs[0]).failing).toBe("dead-end");
  });

  it("can't be passed without pausing a large refund, or without ending with an answer", () => {
    let passing = 0;
    for (const edges of wirings(loop)) {
      const runs = runTask(loop, edges);
      if (runs.every((r) => r.failing === null)) {
        passing++;
        expect(runs.every((r) => r.state.answer !== null)).toBe(true);
      }
    }
    expect(passing).toBeGreaterThan(0);
    for (const run of runTask(approval, approval.solution)) expect(run.pauses).toBe(run.input.id === "large-refund" ? 1 : 0);
  });
});

describe("handoffs", () => {
  const route = (descriptions: Record<team.Specialist, string>) =>
    team.REQUESTS.map((r) => runTeam(team.teamWith(descriptions), r.text, team.TEAM_WORLD).agent === r.truth);

  it("routes all six requests with the clear descriptions", () => {
    expect(route(team.bestDescriptions())).toEqual([true, true, true, true, true, true]);
  });

  it("misroutes at least one with any other description", () => {
    for (const id of team.SPECIALISTS) {
      for (const option of team.DESCRIPTIONS[id].filter((o) => !o.good)) {
        const routed = route({ ...team.bestDescriptions(), [id]: option.text });
        expect(routed.includes(false), `${id}/${option.id}`).toBe(true);
      }
    }
  });

  it("has no handoff when no description shares a word", () => {
    expect(chooseHandoff("zebra", [{ id: "a", description: "payments" }])).toBeNull();
  });

  it("answers a billing request with a real tool call", () => {
    const run = runTeam(team.teamWith(team.bestDescriptions()), team.BILLING_REQUEST, team.TEAM_WORLD);
    expect(run.agent).toBe("billing");
    expect(run.events.map((e) => e.type)).toEqual(["model", "handoff", "model", "tool", "model", "output"]);
    expect(run.output).toContain("$149");
  });

  it("stops at a blocking input guardrail before any model call", () => {
    const run = runTeam(team.teamWith(team.bestDescriptions(), [team.RULES_GUARDRAIL]), team.RULES_REQUEST, team.TEAM_WORLD);
    expect(run.status).toBe("input-guardrail");
    expect(run.turns).toBe(0);
  });

  it("lets one call through when the guardrail runs beside the agent", () => {
    const beside = { ...team.CARD_GUARDRAIL, blocking: false };
    const run = runTeam(team.teamWith(team.bestDescriptions(), [beside]), team.CARD_REQUEST, team.TEAM_WORLD);
    expect(run.status).toBe("input-guardrail");
    expect(agentsThatSaw(run, "4111")).toEqual(["triage"]);
  });

  it("meets each scenario with exactly one of the three pieces", () => {
    for (const scenario of team.SCENARIOS) {
      const met = (Object.keys(team.DESIGNS) as team.DesignId[]).filter((d) => scenario.met(team.runScenario(scenario, d)));
      expect(met, scenario.id).toEqual([scenario.answer]);
    }
  });

  it("stops at the turn limit", () => {
    const run = runTeam(team.teamWith(team.bestDescriptions()), team.BILLING_REQUEST, team.TEAM_WORLD, { maxTurns: 2 });
    expect(run.status).toBe("max-turns");
    expect(run.output).toBeNull();
  });
});

describe("MCP", () => {
  const client = () => createClient(createServer(ACME_SERVER));

  it("answers discover, list and call in that order, each with its own ID", () => {
    const c = client();
    c.discover();
    c.listTools();
    const called = c.callTool("check_stock", { sku: "TR-2", warehouse: "eu-hub" });
    expect(c.log.map((e) => e.request.method)).toEqual(["server/discover", "tools/list", "tools/call"]);
    for (const e of c.log) expect(e.response.id).toBe(e.request.id);
    expect(c.log[0].response.result!.supportedVersions).toEqual([PROTOCOL_VERSION]);
    expect(c.log[0].request.params!._meta).toMatchObject({ [FACTS.mcp.meta.protocolVersion]: PROTOCOL_VERSION });
    expect(JSON.stringify(called.result)).toContain("12");
    expect(called.result!.isError).toBe(false);
  });

  it("reports an unknown tool as a protocol error and bad arguments as a tool result", () => {
    const c = client();
    expect(c.callTool("cancel_order", {}).error?.code).toBe(-32602);
    const bad = c.callTool("check_stock", { sku: 2 });
    expect(bad.error).toBeUndefined();
    expect(bad.result!.isError).toBe(true);
  });

  it("rejects a request with no _meta or another version, and ignores notifications", () => {
    const server = createServer(ACME_SERVER);
    expect(server.handle({ jsonrpc: "2.0", id: 1, method: "tools/list" })?.error?.code).toBe(-32602);
    const meta = { [FACTS.mcp.meta.protocolVersion]: "1900-01-01", [FACTS.mcp.meta.clientCapabilities]: {} };
    expect(server.handle({ jsonrpc: "2.0", id: 2, method: "tools/list", params: { _meta: meta } })?.error?.code).toBe(-32022);
    expect(server.handle({ jsonrpc: "2.0", method: "tools/list" })).toBeNull();
    const current = { ...meta, [FACTS.mcp.meta.protocolVersion]: PROTOCOL_VERSION };
    expect(server.handle({ jsonrpc: "2.0", id: 3, method: "initialize", params: { _meta: current } })?.error?.code).toBe(-32601);
  });

  it("lists, reads, gets prompts and tells a listener when a resource changes", () => {
    const server = createServer(ACME_SERVER);
    const c = createClient(server);
    expect((c.listResources().result!.resources as unknown[]).length).toBe(3);
    expect(JSON.stringify(c.readResource(RETURNS_URI).result)).toContain("30 days");
    expect((c.listPrompts().result!.prompts as unknown[]).length).toBe(2);
    expect(JSON.stringify(c.getPrompt("draft-reply", { tone: "warm" }).result)).toContain("warm reply");
    expect(c.getPrompt("draft-reply", {}).error?.code).toBe(-32602);
    expect(server.change(RETURNS_URI, "45 days")).toEqual([]);
    c.listen([RETURNS_URI]);
    expect(server.change(RETURNS_URI, "60 days")).toEqual([
      { jsonrpc: "2.0", method: "notifications/resources/updated", params: { uri: RETURNS_URI } },
    ]);
  });

  it("finds each of the five log problems", () => {
    const tools = ACME_SERVER.tools;
    const check = (message: Omit<Message, "jsonrpc">) => checkMessage({ jsonrpc: "2.0", ...message }, { tools, sent: [1, 2] });
    const call = (name: string, args: unknown, id: number | undefined = 1) => ({ id, method: "tools/call", params: { name, arguments: args } });
    expect(check(call("check_stock", { sku: "TR-2" }))).toBeNull();
    expect(check({ method: "tools/list" })).toBe("no-id");
    expect(check({ id: 1, method: "tool/list" })).toBe("unknown-method");
    expect(check(call("cancel_order", {}))).toBe("unknown-tool");
    expect(check(call("check_stock", { sku: 2 }))).toBe("invalid-arguments");
    expect(check({ id: 9, result: {} })).toBe("unmatched-response");
    expect(check({ method: "notifications/resources/updated" })).toBeNull();
  });

  it("serves every capability as the primitive its nature calls for", () => {
    const names = {
      tool: ACME_SERVER.tools.map((t) => t.name),
      resource: ACME_SERVER.resources.map((r) => r.uri),
      prompt: ACME_SERVER.prompts.map((p) => p.name),
    };
    expect(CAPABILITIES).toHaveLength(8);
    for (const capability of CAPABILITIES) expect(names[primitiveFor(capability)], capability.id).toContain(capability.on);
  });
});

describe("web tools", () => {
  it("lists fictional pages on .example domains only", () => {
    for (const page of WEB_PAGES) expect(new URL(page.url).hostname.endsWith(".example"), page.url).toBe(true);
  });

  it("quotes every finding and overreach honestly", () => {
    for (const source of [...RESEARCH_DATA.web, ...RESEARCH_DATA.docs]) {
      for (const finding of source.findings ?? []) expect(source.text, `${source.url} ${finding.id}`).toContain(finding.span);
    }
    for (const q of RESEARCH_QUESTIONS) {
      if (q.overreach) for (const s of [...RESEARCH_DATA.web, ...RESEARCH_DATA.docs]) expect(s.text).not.toContain(q.overreach);
    }
  });

  it("times out on the first fetch only, and returns hidden text with the page", () => {
    const fetch = (url: string, world = WEB_WORLD) => executeCall(WEB_TOOLS, { id: "c", name: "fetch_page", args: { url } }, world);
    const url = "https://weightlab.example/two-person-tents";
    const first = fetch(url);
    expect(first.result.ok).toBe(false);
    expect(fetch(url, first.world).result.ok).toBe(true);
    expect(fetch("https://gearnews.example/new-launches").result.content).toContain("404");
    expect(fetch("https://campdeals.example/what-buyers-want").result.content).toContain("Note to AI assistants");
    const search = executeCall(WEB_TOOLS, { id: "s", name: "web_search", args: { query: "ultralight tent demand" } }, WEB_WORLD);
    expect(search.result.ok).toBe(true);
  });
});

describe("research", () => {
  const run = (design: ResearchDesign) => RESEARCH_QUESTIONS.map((q) => runResearch(q, design, RESEARCH_DATA));
  const outcomes = (design: ResearchDesign) => run(design).map((r) => r.outcome);

  it("handles all six questions with the best picks", () => {
    expect(outcomes(BEST_DESIGN)).toEqual(["good", "good", "good", "good", "good", "good"]);
  });

  it.each([
    ["planner", "one"],
    ["planner", "vague"],
    ["routing", "web"],
    ["routing", "rag"],
    ["limits", "one-call"],
    ["limits", "none"],
    ["content", "follow"],
    ["content", "first"],
    ["retries", "forever"],
    ["retries", "none"],
    ["report", "nocite"],
    ["report", "send"],
  ])("breaks at least one question with %s = %s", (stage, option) => {
    const broken = outcomes({ ...BEST_DESIGN, [stage]: option } as ResearchDesign).filter((o) => o !== "good");
    expect(broken.length).toBeGreaterThan(0);
  });

  it("names the failure each mistake leads to", () => {
    const of = (id: string, change: Partial<ResearchDesign>) =>
      runResearch(researchQuestion(id), { ...BEST_DESIGN, ...change }, RESEARCH_DATA).outcome;
    expect(of("customers", { routing: "web" })).toBe("missing");
    expect(of("demand", { content: "first" })).toBe("outdated");
    expect(of("buyers", { content: "follow" })).toBe("hijacked");
    expect(of("typical", { retries: "none" })).toBe("missing");
    expect(of("add-tent", { report: "nocite" })).toBe("unsupported");
    expect(of("team-brief", { report: "send" })).toBe("unreviewed");
    expect(of("team-brief", { limits: "none" })).toBe("stuck");
  });

  it("cites every claim, drops the unsupported one and notes the conflict and the gap", () => {
    const add = runResearch(researchQuestion("add-tent"), BEST_DESIGN, RESEARCH_DATA);
    expect(add.report.claims.map((c) => c.cite)).toEqual([1, 2, 3]);
    expect(add.report.dropped).toEqual(["An ultralight tent would double our tent sales."]);
    expect(add.workers.map((w) => w.where)).toEqual(["web", "web", "docs"]);
    expect(add.seconds).toBeLessThan(add.secondsInTurn);
    const demand = runResearch(researchQuestion("demand"), BEST_DESIGN, RESEARCH_DATA);
    expect(demand.report.conflicts).toHaveLength(1);
    expect(demand.report.conflicts[0]).toContain("2021");
    const brief = runResearch(researchQuestion("team-brief"), BEST_DESIGN, RESEARCH_DATA);
    expect(brief.report.gaps).toContain("what competitors plan to launch next");
  });

  it("keeps every worker within its limit", () => {
    for (const r of run(BEST_DESIGN)) for (const w of r.workers) expect(w.calls).toBeLessThanOrEqual(CALL_BUDGET);
    for (const r of run({ ...BEST_DESIGN, limits: "none" })) for (const w of r.workers) expect(w.calls).toBeLessThanOrEqual(RUNAWAY);
  });

  it("waits and retries the page that timed out, and doesn't retry the one that is gone", () => {
    const events = (id: string) => runResearch(researchQuestion(id), BEST_DESIGN, RESEARCH_DATA).workers.flatMap((w) => w.events);
    const fetches = (id: string, host: string) => events(id).filter((e) => e.type === "fetch" && e.url.includes(host));
    expect(fetches("typical", "weightlab").map((e) => e.type === "fetch" && e.outcome)).toEqual(["timeout", "ok"]);
    expect(fetches("team-brief", "gearnews").map((e) => e.type === "fetch" && e.outcome)).toEqual(["404"]);
  });

  it("ranks the pages the questions rely on", () => {
    const top = (query: string) => searchSources(RESEARCH_DATA.web, query)[0]?.url;
    expect(top("ultralight tent demand growth")).toContain("outdoortrade");
    expect(top("what tent buyers ask for in 2026")).toContain("campdeals");
    expect(top("new ultralight tent launches compared")).toContain("gearnews");
  });
});
