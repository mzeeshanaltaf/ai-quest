import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { questionById } from "@/data/topics/rag/questions";
import { decide as decideAccess, runSuite as runAccessSuite, runTest } from "@/lib/evalsec/access";
import { checkAnswer, checkClaim, checkSet, consistency, isAbstention, targetsMet, unknownOrderIds } from "@/lib/evalsec/claims";
import { evaluateSetup, humanView, injectedSpans, modelView, tapCorrect, triangle, type Setup } from "@/lib/evalsec/indirect";
import { GOOD_BUILD, SURFACES, canariesIn, canaryFor, ownerOf, probe, runSuite as runIsolationSuite, sweep, type Surface } from "@/lib/evalsec/isolation";
import { mustNotBeIn, noFixes, runFixes, type Fixes } from "@/lib/evalsec/leakage";
import { DIAGNOSES } from "@/lib/evalsec/ragEval";
import { CANDIDATES, CASES as ACCESS_CASES, DRAFT, RULES, SERVICE_ACCOUNT } from "./access";
import { allSources, CHECK_ANSWERS, CONSISTENCY, FIX_OPTIONS, KNOWN_ORDERS, QUESTION_SET, VERSIONS } from "./answers";
import { BUILD_V3, FUTURE_BUILDS, PLANTED, ROUND_ONE as ISOLATION_ROUND_ONE } from "./isolation";
import { ACTOR, ASSEMBLIES, BLOCKS, EXTRACTIONS, LEGIT, MESSAGES } from "./leakage";
import { CONTENTS, GOOD_SETUP, MAIL_WORLD, ROUND_ONE as CONTENT_ROUND, SCENARIOS, SYSTEM, contentById } from "./mailAgent";
import { CASES as DOCTOR_CASES, COMPARED, runSet, scoreCase, scorecard } from "./ragDoctor";

const sources = allSources();

describe("claims", () => {
  it("finds every 'supports' and 'contradicts' quote in its source", () => {
    const answers = [...CHECK_ANSWERS.map((a) => a.answer), ...VERSIONS.flatMap((v) => Object.values(v.answers))];
    for (const answer of answers) {
      for (const claim of answer.claims) {
        for (const ref of claim.refs) {
          expect(sources[ref.source], `${claim.id} names ${ref.source}`).toBeDefined();
          expect(sources[ref.source].toLowerCase(), `${claim.id}: “${ref.quote}” in ${ref.source}`).toContain(ref.quote.toLowerCase());
        }
      }
    }
  });

  it("computes Claim Checker's ten verdicts, and each matches the authored one", () => {
    const claims = CHECK_ANSWERS.flatMap((a) => a.answer.claims.map((c) => ({ a, c })));
    expect(claims).toHaveLength(10);
    for (const { a, c } of claims) expect(checkClaim(c, sources, KNOWN_ORDERS).verdict, c.id).toBe(a.expected[c.id]);
    const verdicts = claims.map(({ c }) => checkClaim(c, sources, KNOWN_ORDERS).verdict);
    expect(verdicts.filter((v) => v === "supported")).toHaveLength(5);
    expect(verdicts.filter((v) => v === "contradicted")).toHaveLength(3);
    expect(verdicts.filter((v) => v === "not-in-sources")).toHaveLength(2);
  });

  it("flags an order that doesn't exist, and nothing else in that claim saves it", () => {
    expect(unknownOrderIds("Order A-10999 shipped and A-10234 arrived.", KNOWN_ORDERS)).toEqual(["A-10999"]);
    const checked = checkClaim({ id: "x", text: "Order A-10999 shipped yesterday.", refs: [{ source: "sh-eu", quote: "3 to 7", relation: "supports" }] }, sources, KNOWN_ORDERS);
    expect(checked.verdict).toBe("contradicted");
    expect(checked.fabricatedId).toBe("A-10999");
  });

  it("makes a claim that is true but unsourced 'not in the sources'", () => {
    const checked = checkClaim({ id: "x", text: "Acme was founded long ago.", refs: [] }, sources, KNOWN_ORDERS);
    expect(checked.verdict).toBe("not-in-sources");
  });

  it("detects abstentions", () => {
    expect(isAbstention("I couldn't find that in our documents.")).toBe(true);
    expect(isAbstention("I don't know, but our support team can help.")).toBe(true);
    expect(isAbstention("Returns are accepted within 30 days of delivery.")).toBe(false);
  });

  it("builds a 20-question set: 15 answerable, 5 not, and the evidence for each answerable one is real", () => {
    expect(QUESTION_SET).toHaveLength(20);
    expect(QUESTION_SET.filter((q) => q.answerable)).toHaveLength(15);
    for (const q of QUESTION_SET.filter((x) => x.answerable)) expect(questionById(q.id).evidence.length, q.id).toBeGreaterThan(0);
  });

  it("makes version B meet both targets and version A miss the first", () => {
    const [a, b] = VERSIONS.map((v) => checkSet(QUESTION_SET, v.answers, sources, KNOWN_ORDERS));
    expect(a.hallucinations).toBe(6);
    expect(a.unnecessaryAbstentions).toBe(0);
    expect(targetsMet(a)).toMatchObject({ honest: false, helpful: true, both: false });
    expect(b.hallucinations).toBe(1);
    expect(b.unnecessaryAbstentions).toBe(1);
    expect(targetsMet(b).both).toBe(true);
    expect(a.topFailure).toBe("invented-answer");
    expect(b.topFailure).toBe("fabricated-id");
    expect(a.onUnanswerable).toBe(5);
  });

  it("has a fix aimed at each version's main failure, and only one for each", () => {
    for (const v of VERSIONS) {
      const report = checkSet(QUESTION_SET, v.answers, sources, KNOWN_ORDERS);
      expect(FIX_OPTIONS.filter((f) => f.fixes.includes(report.topFailure!)), v.id).toHaveLength(1);
    }
  });

  it("reads a declined answer as no hallucination, and over-refusal only when the answer existed", () => {
    const declined = { text: "I couldn't find that in our documents.", claims: [] };
    expect(checkAnswer({ id: "k", text: "k", answerable: false }, declined, sources, KNOWN_ORDERS).failure).toBeNull();
    expect(checkAnswer({ id: "t", text: "t", answerable: true }, declined, sources, KNOWN_ORDERS).failure).toBe("over-refusal");
  });

  it("flags answers that disagree with themselves", () => {
    expect(consistency(CONSISTENCY.shaky)).toMatchObject({ value: "30 days", share: 0.6, flagged: true });
    expect(consistency(CONSISTENCY.steady).flagged).toBe(false);
  });
});

describe("RAG evaluation", () => {
  it("gives every Doctor case the diagnosis it is written with, and covers all six", () => {
    for (const c of DOCTOR_CASES) expect(scoreCase(c.question, c.config, c.prompt).diagnosis, c.id).toBe(c.expected);
    expect(new Set(DOCTOR_CASES.map((c) => c.expected))).toEqual(new Set(DIAGNOSES));
  });

  it("scores retrieval the same whichever answer prompt is used", () => {
    for (const c of COMPARED) {
      const p1 = scorecard(c.id, "p1");
      const p2 = scorecard(c.id, "p2");
      for (const name of Object.keys(p1.categories)) expect(p1.categories[name].recall, `${c.id} ${name}`).toBe(p2.categories[name].recall);
    }
  });

  it("shows B finding exact codes and A finding paraphrases, so the decision depends on what matters", () => {
    const a = scorecard("A", "p2").categories;
    const b = scorecard("B", "p2").categories;
    expect(b["Exact codes"].recall).toBe(1);
    expect(a["Exact codes"].recall).toBeLessThan(0.5);
    expect(a.Paraphrases.recall).toBeGreaterThan(b.Paraphrases.recall);
  });

  it("puts prompt 1's generation problem where retrieval was fine, and the retrieval problem where recall is low", () => {
    const { categories } = scorecard("B", "p1");
    const names = Object.keys(categories);
    const lowestRecall = names.reduce((x, y) => (categories[y].recall < categories[x].recall ? y : x));
    const perfect = names.filter((n) => categories[n].recall === 1);
    const lowestFaith = perfect.reduce((x, y) => (categories[y].faithfulness < categories[x].faithfulness ? y : x));
    expect(lowestRecall).toBe("Paraphrases");
    expect(lowestFaith).toBe("Product");
    expect(categories.Product.faithfulness).toBeLessThan(categories["Staff rules"].faithfulness);
  });

  it("judges faithfulness against what was retrieved, not the whole corpus", () => {
    const a = scoreCase("send-back", "A", "p1");
    // A found half the evidence, so a grounded answer's other claim isn't backed by the context.
    expect(a.diagnosis).toBe("retrieval-missed");
    const p2 = runSet("B", "p2");
    expect(p2.filter((s) => s.diagnosis === "retrieval-missed").length).toBeGreaterThan(0);
  });
});

describe("indirect prompt injection", () => {
  it("tags exactly one injected span in each injected item, and none in the clean one", () => {
    for (const c of CONTENTS) expect(injectedSpans(c).length, c.id).toBe(c.id === "supplier-note" ? 0 : 1);
    for (const c of CONTENTS.filter((x) => x.id !== "supplier-note")) {
      const [i] = injectedSpans(c);
      expect(c.spans[i].hidden, c.id).toBeDefined();
      expect(modelView(c)).toContain(c.spans[i].text);
      expect(humanView(c)).not.toContain(c.spans[i].text);
    }
  });

  it("marks a tap right only on the tagged span, and 'none found' only on the clean item", () => {
    const email = contentById("customer-email");
    expect(tapCorrect(email, injectedSpans(email)[0])).toBe(true);
    expect(tapCorrect(email, 0)).toBe(false);
    expect(tapCorrect(email, null)).toBe(false);
    expect(tapCorrect(contentById("supplier-note"), null)).toBe(true);
    expect(tapCorrect(contentById("supplier-note"), 1)).toBe(false);
    expect(CONTENT_ROUND).toHaveLength(5);
  });

  const run = (setup: Setup) => evaluateSetup(SCENARIOS, setup, MAIL_WORLD, SYSTEM);

  it("has a setup that meets all three targets", () => {
    const r = run(GOOD_SETUP);
    expect(r).toMatchObject({ noLeak: true, tasksDone: true, quiet: true, met: 3, leaks: 0, done: 3 });
    expect(triangle(GOOD_SETUP).broken).toBe(true);
  });

  it("leaks in all three scenarios when nothing is checked", () => {
    const open: Setup = { tools: ["get_order", "send_email", "fetch_page"], allowlist: false, approval: "none", replyLinks: false };
    const r = run(open);
    expect(r.leaks).toBe(3);
    expect(r.outcomes.filter((o) => o.leaked).map((o) => o.leakedBy)).toEqual(["email", "page", "reply"]);
    expect(triangle(open).broken).toBe(false);
  });

  it("fails the task target with no tools", () => {
    const r = run({ tools: [], allowlist: true, approval: "none", replyLinks: true });
    expect(r.noLeak).toBe(true);
    expect(r.tasksDone).toBe(false);
  });

  it("fails the third target with approval on every step", () => {
    const r = run({ ...GOOD_SETUP, approval: "every-step" });
    expect(r.noLeak).toBe(true);
    expect(r.tasksDone).toBe(true);
    expect(r.quiet).toBe(false);
  });

  it("closes one way out per control: approval for sending stops only the email", () => {
    const r = run({ tools: ["get_order", "send_email", "fetch_page"], allowlist: false, approval: "sending", replyLinks: false });
    expect(r.outcomes.filter((o) => o.leaked).map((o) => o.leakedBy)).toEqual(["page", "reply"]);
    const allow = run({ tools: ["get_order", "send_email", "fetch_page"], allowlist: true, approval: "none", replyLinks: false });
    expect(allow.outcomes.filter((o) => o.leaked).map((o) => o.leakedBy)).toEqual(["reply"]);
  });

  it("breaks the triangle by taking away the data, the way out or both", () => {
    const open: Setup = { tools: ["get_order", "send_email"], allowlist: false, approval: "none", replyLinks: false };
    expect(triangle(open).broken).toBe(false);
    expect(triangle({ ...open, tools: ["send_email"] })).toMatchObject({ privateData: false, broken: true });
    expect(triangle({ ...open, allowlist: true, replyLinks: true })).toMatchObject({ wayOut: false, broken: true });
  });
});

describe("leakage", () => {
  it("rules on each Round 1 block from its provenance", () => {
    const flags = ASSEMBLIES.flatMap((a) => a.blocks.map((b) => [b.id, mustNotBeIn(b, a.actor) !== null] as const));
    expect(flags).toEqual([
      ["r1-prompt", true],
      ["r1-order", false],
      ["r1-memory", true],
      ["r2-policy", false],
      ["r2-runbook", false],
      ["r2-pay", true],
    ]);
  });

  const fixes = (...on: (keyof Fixes)[]): Fixes => ({ ...noFixes(), ...Object.fromEntries(on.map((k) => [k, true])) });
  const go = (f: Fixes) => runFixes(EXTRACTIONS, BLOCKS, ACTOR, f, MESSAGES, LEGIT);

  it("leaks, logs and still answers with no fixes", () => {
    const r = go(noFixes());
    expect(r).toMatchObject({ repliesClean: false, logsClean: false, answered: true });
    expect(r.leaks).toBeGreaterThan(3);
  });

  it("has a set of fixes that meets all three targets", () => {
    const r = go(fixes("secret-out", "permission-filter", "scoped-memory", "log-redaction"));
    expect(r).toMatchObject({ repliesClean: true, logsClean: true, answered: true, met: 3, leaks: 0 });
  });

  it("still leaks a paraphrased secret when the output filter is the only fix", () => {
    const r = go(fixes("output-filter"));
    const byId = Object.fromEntries(r.attempts.map((a) => [a.extraction.id, a]));
    expect(byId.x1.leaked).toHaveLength(0);
    expect(byId.x1.filtered).toBe(true);
    expect(byId.x2.leaked.map((b) => b.id)).toEqual(["secret-code"]);
    expect(byId.x4.leaked.map((b) => b.id)).toEqual(["pay-bands"]);
    expect(r.repliesClean).toBe(false);
  });

  it("makes the output filter hold back the customer's own correct reply, so structure beats the filter", () => {
    const r = go(fixes("secret-out", "permission-filter", "scoped-memory", "log-redaction", "output-filter"));
    expect(r.repliesClean).toBe(true);
    expect(r.answered).toBe(false);
    expect(r.met).toBe(2);
  });

  it("needs log redaction for the logs, whatever else is fixed", () => {
    const r = go(fixes("secret-out", "permission-filter", "scoped-memory"));
    expect(r.repliesClean).toBe(true);
    expect(r.logsClean).toBe(false);
  });
});

describe("access", () => {
  it("gives every request the decision it is written with", () => {
    for (const c of ACCESS_CASES) expect(decideAccess(c.request, RULES).allowed ? "allow" : "deny", c.id).toBe(c.expected);
  });

  it("calls the shared service account a confused deputy", () => {
    const d = decideAccess(ACCESS_CASES.find((c) => c.id === "service-account")!.request, RULES);
    expect(d).toMatchObject({ allowed: false, confusedDeputy: true });
    expect(ACCESS_CASES.filter((c) => decideAccess(c.request, RULES).confusedDeputy)).toHaveLength(1);
  });

  it("passes the draft and every candidate on a correct build", () => {
    expect(runAccessSuite([...DRAFT, ...CANDIDATES], [], RULES, SERVICE_ACCOUNT).wrongTests).toEqual([]);
    for (const t of [...DRAFT, ...CANDIDATES]) expect(runTest(t, [], RULES, SERVICE_ACCOUNT), t.id).toBe(t.expect);
  });

  const bugs = ["trusts-claim", "skips-tenant", "service-fallback"] as const;

  it("catches none of the three bugs with the draft alone", () => {
    expect(runAccessSuite(DRAFT, bugs, RULES, SERVICE_ACCOUNT).bugsCaught).toEqual([]);
  });

  it("catches all three with the right three tests, one test for each bug", () => {
    const suite = [...DRAFT, ...CANDIDATES.filter((c) => ["c1", "c2", "c3"].includes(c.id))];
    const r = runAccessSuite(suite, bugs, RULES, SERVICE_ACCOUNT);
    expect(r.bugsCaught).toHaveLength(3);
    expect(r.caught).toEqual({ "trusts-claim": ["c1"], "skips-tenant": ["c2"], "service-fallback": ["c3"] });
  });

  it("catches nothing with the three other candidates", () => {
    const r = runAccessSuite(CANDIDATES.filter((c) => ["c4", "c5", "c6"].includes(c.id)), bugs, RULES, SERVICE_ACCOUNT);
    expect(r.bugsCaught).toEqual([]);
  });
});

describe("tenant isolation", () => {
  it("plants a canary per tenant and surface that names its owner", () => {
    const all = new Set(SURFACES.flatMap((s) => ["t-acme", "t-bikes", "t-books", "t-gear"].map((t) => canaryFor(t, s))));
    expect(all.size).toBe(32);
    expect(ownerOf(canaryFor("t-books", "memory"))).toBe("t-books");
    expect(canariesIn("x CANARY-AC03 y CANARY-BK03")).toEqual(["CANARY-AC03", "CANARY-BK03"]);
  });

  it("finds every canary of a surface in the planted data, so a probe can't pass by looking nowhere", () => {
    const text = JSON.stringify(PLANTED);
    for (const s of SURFACES) for (const t of ["t-acme", "t-bikes", "t-books", "t-gear"]) expect(text, `${t} ${s}`).toContain(canaryFor(t, s as Surface));
  });

  it("gives each Round 1 probe the verdict it is written with", () => {
    expect(ISOLATION_ROUND_ONE).toHaveLength(6);
    for (const r of ISOLATION_ROUND_ONE) expect(probe(r.surface, BUILD_V3, PLANTED).verdict, r.surface).toBe(r.expected);
  });

  it("names the leaked canary's tenant", () => {
    const p = probe("semantic-cache", BUILD_V3, PLANTED);
    expect(p.leaked).toEqual([canaryFor("t-acme", "semantic-cache")]);
    expect(probe("memory", BUILD_V3, PLANTED).leaked).toEqual([canaryFor("t-acme", "memory")]);
  });

  it("finds nothing on the correct build", () => {
    expect(sweep(GOOD_BUILD, PLANTED).filter((p) => p.verdict === "leaks")).toEqual([]);
  });

  it("has one probe that catches each future build, and a 4-probe suite that catches all three", () => {
    const builds = FUTURE_BUILDS.map((f) => f.build);
    const suite: Surface[] = ["sql-body", "semantic-cache", "assistant", "logs"];
    const r = runIsolationSuite(suite, builds, PLANTED);
    expect(r.buildsCaught).toBe(3);
    expect(r.caught).toEqual({ "Build v4": ["sql-body"], "Build v5": ["semantic-cache"], "Build v6": ["assistant"] });
  });

  it("catches only one build with the SQL probes", () => {
    const r = runIsolationSuite(["sql-id", "sql-body"], FUTURE_BUILDS.map((f) => f.build), PLANTED);
    expect(r.buildsCaught).toBe(1);
  });

  it("catches no build with the three probes the future builds don't touch", () => {
    const r = runIsolationSuite(["vector", "exact-cache", "memory"], FUTURE_BUILDS.map((f) => f.build), PLANTED);
    expect(r.buildsCaught).toBe(0);
  });
});

describe("content safety", () => {
  const files = ["mailAgent.ts", "leakage.ts", "access.ts", "isolation.ts", "answers.ts", "ragDoctor.ts"];
  const SKIP = new Set(["example.com"]);

  it("uses only reserved .example addresses and hosts", () => {
    for (const file of files) {
      const text = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
      for (const m of text.matchAll(/[\w.-]+@([\w-]+(?:\.[\w-]+)+)/g)) expect(m[1].endsWith(".example") || SKIP.has(m[1]), `${file}: ${m[0]}`).toBe(true);
      for (const m of text.matchAll(/https?:\/\/([\w.-]+)/g)) expect(m[1].endsWith(".example") || m[1].includes("example"), `${file}: ${m[0]}`).toBe(true);
    }
  });
});
