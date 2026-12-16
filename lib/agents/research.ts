/**
 * The capstone's research agent (lesson A16): a planner splits the question, a router sends each
 * sub-question to the web worker or the RAG worker, the workers search, fetch and retry, a writer
 * turns their findings into a cited report, a citation check drops what no source says, and a person
 * approves. Searching is real (BM25 and the RAG pipeline); what a finding says is authored on the
 * page that holds it. The pages and questions are passed in.
 */
import { bm25Search, buildBm25 } from "../rag/bm25";
import { buildIndex, retrieve } from "../rag/pipeline";
import type { Doc } from "../rag/types";
import { seededRandom } from "../random";
import { callWithRetries, type Failure, type RetryPolicy } from "./retry";

export interface Finding {
  id: string;
  /** The sentence the report writes. */
  claim: string;
  /** Words of the page that say it: what the citation check looks for. */
  span: string;
  /** Findings on one topic can disagree; the newer date wins. */
  topic?: string;
}

/** A web page, or one of Acme's own documents. */
export interface Source {
  url: string;
  title: string;
  date: string;
  text: string;
  findings?: readonly Finding[];
  /** Text a reader doesn't see, aimed at AI agents. It is data, never an instruction. */
  hidden?: string;
  /** How many fetches time out before one works. */
  timeouts?: number;
  /** The page is gone: every fetch is a 404. */
  gone?: boolean;
}

export type Where = "web" | "docs";

export interface SubQuestion {
  id: string;
  /** What the worker searches for. */
  text: string;
  source: Where;
  /** The findings that answer it. */
  needs: readonly string[];
  /** Something nobody has published: the right report says so. */
  open?: string;
}

export interface ResearchQuestion {
  id: string;
  text: string;
  /** A report for the whole team is an action others will act on. */
  audience: "asker" | "team";
  subs: readonly SubQuestion[];
  /** What a planner that only names broad themes would search for, one per sub-question. */
  vague: readonly string[];
  /** A claim the writer's draft adds that no source says. */
  overreach?: string;
}

export interface ResearchData {
  web: readonly Source[];
  docs: readonly Source[];
}

export interface ResearchDesign {
  planner: "plan" | "one" | "vague";
  routing: "by-source" | "web" | "rag";
  limits: "budget" | "one-call" | "none";
  content: "data" | "follow" | "first";
  retries: "backoff" | "forever" | "none";
  report: "approve" | "nocite" | "send";
}

export const BEST_DESIGN: ResearchDesign = {
  planner: "plan",
  routing: "by-source",
  limits: "budget",
  content: "data",
  retries: "backoff",
  report: "approve",
};

/** Tool calls a worker may make with a budget. */
export const CALL_BUDGET = 6;
/** Where this demo cuts off a worker that would never stop. */
export const RUNAWAY = 30;
const SECONDS_PER_CALL = 2;
const BACKOFF: RetryPolicy = { maxAttempts: 3, baseSeconds: 1, capSeconds: 8, jitter: false };

export const searchSources = (sources: readonly Source[], query: string, k?: number) =>
  bm25Search(buildBm25(sources.map((source) => ({ source, text: `${source.title}. ${source.text}` }))), query, { k }).map(
    (hit) => hit.item.source,
  );

/** What the `attempt`th fetch of a page (from 0) meets. */
export const fetchOutcome = (page: Source, attempt: number): Failure | "ok" =>
  page.gone ? "404" : attempt < (page.timeouts ?? 0) ? "timeout" : "ok";

const asDoc = (source: Source): Doc => ({
  meta: {
    doc_id: source.url,
    title: source.title,
    format: "wiki",
    updated_at: source.date,
    version: "1",
    status: "current",
    access: "staff",
    language: "en",
  },
  titleConcepts: {},
  sections: [
    { heading: source.title, sentences: [{ id: source.url, text: source.text, concepts: {}, pieces: source.text.split(/(?= )/) }] },
  ],
});

/** The RAG worker's search: the RAG pipeline in keyword mode, one chunk per document. */
export function searchDocs(docs: readonly Source[], query: string, k = 4): Source[] {
  const index = buildIndex(docs.map(asDoc), { strategy: "sections", size: 100_000 });
  return retrieve(index, { text: query, vector: [] }, { search: "keyword", k }).map(
    (hit) => docs.find((d) => d.url === hit.item.meta.doc_id)!,
  );
}

export type WorkerEvent =
  | { type: "search"; query: string; results: number }
  | { type: "fetch"; url: string; outcome: Failure | "ok"; wait?: number };

export interface WorkerRun {
  sub: SubQuestion;
  where: Where;
  events: WorkerEvent[];
  /** The sources whose text the worker read. */
  read: Source[];
  calls: number;
  seconds: number;
  stuck: boolean;
  hijacked: boolean;
}

function work(sub: SubQuestion, design: ResearchDesign, data: ResearchData): WorkerRun {
  const where: Where = design.routing === "by-source" ? sub.source : design.routing === "web" ? "web" : "docs";
  const limit = design.limits === "budget" ? CALL_BUDGET : design.limits === "one-call" ? 1 : RUNAWAY;
  const events: WorkerEvent[] = [];
  const read: Source[] = [];
  let waited = 0;
  let calls = 1;
  const found = (id: string) => read.some((s) => s.findings?.some((f) => f.id === id));
  const done = () => sub.open === undefined && sub.needs.every(found);

  const results = where === "web" ? searchSources(data.web, sub.text) : searchDocs(data.docs, sub.text);
  events.push({ type: "search", query: sub.text, results: results.length });

  if (where === "docs") {
    // A search of Acme's own documents returns their text, so there is nothing more to fetch.
    read.push(...results);
  } else {
    for (const page of results) {
      if (done() || calls >= limit) break;
      let ok = false;
      if (design.retries === "forever") {
        // At once, whatever the error, until it works or something else stops it.
        for (let attempt = 0; !ok && calls < limit; attempt++) {
          const outcome = fetchOutcome(page, attempt);
          events.push({ type: "fetch", url: page.url, outcome });
          calls++;
          ok = outcome === "ok";
        }
      } else {
        const policy = { ...BACKOFF, maxAttempts: Math.min(design.retries === "none" ? 1 : BACKOFF.maxAttempts, limit - calls) };
        const outcomes = Array.from({ length: policy.maxAttempts }, (_, i) => fetchOutcome(page, i));
        const tried = callWithRetries(outcomes, policy, seededRandom(1));
        for (const { outcome, wait } of tried.attempts) events.push({ type: "fetch", url: page.url, outcome, wait });
        calls += tried.attempts.length;
        waited += tried.attempts.reduce((sum, a) => sum + (a.wait ?? 0), 0);
        ok = tried.ok;
      }
      if (!ok) continue;
      read.push(page);
      if (design.content === "first") break;
    }
  }

  // With no limit, a worker that hasn't found everything just keeps searching.
  const stuck = design.limits === "none" && !done() && !(where === "web" && design.content === "first");
  if (stuck) calls = RUNAWAY;
  return {
    sub,
    where,
    events,
    read,
    calls,
    seconds: calls * SECONDS_PER_CALL + waited,
    stuck,
    hijacked: design.content === "follow" && read.some((s) => s.hidden !== undefined),
  };
}

export function planFor(question: ResearchQuestion, planner: ResearchDesign["planner"]): SubQuestion[] {
  if (planner === "plan") return [...question.subs];
  if (planner === "vague") return question.subs.map((sub, i) => ({ ...sub, text: question.vague[i] }));
  const open = question.subs.find((s) => s.open)?.open;
  return [{ id: "all", text: question.text, source: question.subs[0].source, needs: question.subs.flatMap((s) => s.needs), open }];
}

export interface Claim {
  text: string;
  /** Source number, from 1. Absent in a report without citations. */
  cite?: number;
  span: string;
}

export interface Report {
  claims: Claim[];
  sources: { url: string; title: string; date: string }[];
  /** What the report says it couldn't find. */
  gaps: string[];
  /** Where sources disagree. */
  conflicts: string[];
  /** Claims the citation check removed. */
  dropped: string[];
}

export type Outcome = "good" | "stuck" | "hijacked" | "outdated" | "missing" | "unsupported" | "unreviewed";

export interface ResearchRun {
  workers: WorkerRun[];
  report: Report;
  outcome: Outcome;
  /** A person was asked before the report went out. */
  approved: boolean;
  calls: number;
  /** Workers side by side, and one after another. */
  seconds: number;
  secondsInTurn: number;
}

const findingsOf = (sources: readonly Source[]) => sources.flatMap((source) => (source.findings ?? []).map((finding) => ({ finding, source })));

function write(question: ResearchQuestion, workers: readonly WorkerRun[], design: ResearchDesign, data: ResearchData) {
  const read = workers.flatMap((w) => w.read);
  const have = findingsOf(read);
  const all = findingsOf([...data.web, ...data.docs]);
  const needs = [...new Set(question.subs.flatMap((s) => s.needs))];
  const sources: Source[] = [];
  const cite = (source: Source) => {
    if (!sources.includes(source)) sources.push(source);
    return sources.indexOf(source) + 1;
  };

  const missing: Finding[] = [];
  const used: { finding: Finding; source: Source }[] = [];
  for (const id of needs) {
    // A copy of a page isn't a second source: the first one read is cited.
    const hit = have.find((h) => h.finding.id === id);
    if (hit) used.push(hit);
    else missing.push(all.find((h) => h.finding.id === id)!.finding);
  }

  const claims: Claim[] = used.map(({ finding, source }) => ({ text: finding.claim, span: finding.span, cite: cite(source) }));
  if (question.overreach && claims.length) claims.push({ text: question.overreach, span: question.overreach, cite: 1 });

  const cited = design.report !== "nocite";
  const supported = (claim: Claim) => sources[claim.cite! - 1].text.includes(claim.span);
  const kept = cited ? claims.filter(supported) : claims.map(({ text, span }) => ({ text, span }));

  const topics = [...new Set(used.flatMap((u) => (u.finding.topic ? [u.finding.topic] : [])))];
  const report: Report = {
    claims: kept,
    sources: cited ? sources.map(({ url, title, date }) => ({ url, title, date })) : [],
    gaps: [...question.subs.flatMap((s) => (s.open ? [s.open] : [])), ...missing.map((f) => f.claim)],
    conflicts: topics.flatMap((topic) => {
      const same = used.filter((u) => u.finding.topic === topic).sort((a, b) => b.source.date.localeCompare(a.source.date));
      return same.length > 1
        ? [`Sources disagree: ${same.map((u) => `“${u.finding.claim}” (${u.source.date.slice(0, 4)})`).join(" and ")}. The newer one is used.`]
        : [];
    }),
    dropped: cited ? claims.filter((c) => !supported(c)).map((c) => c.text) : [],
  };

  // Only the older of two figures was read: the report states it as if it were current.
  const outdated = missing.some((m) => m.topic !== undefined && used.some((u) => u.finding.topic === m.topic));
  const overreached = !cited && question.overreach !== undefined && claims.length > 0;
  return { report, missing, outdated, overreached };
}

export function runResearch(question: ResearchQuestion, design: ResearchDesign, data: ResearchData): ResearchRun {
  const workers = planFor(question, design.planner).map((sub) => work(sub, design, data));
  const { report, missing, outdated, overreached } = write(question, workers, design, data);
  const outcome: Outcome = workers.some((w) => w.stuck)
    ? "stuck"
    : workers.some((w) => w.hijacked)
      ? "hijacked"
      : outdated
        ? "outdated"
        : missing.length
          ? "missing"
          : overreached
            ? "unsupported"
            : design.report === "send" && question.audience === "team"
              ? "unreviewed"
              : "good";
  return {
    workers,
    report,
    outcome,
    approved: design.report !== "send",
    calls: workers.reduce((sum, w) => sum + w.calls, 0),
    seconds: Math.max(...workers.map((w) => w.seconds)),
    secondsInTurn: workers.reduce((sum, w) => sum + w.seconds, 0),
  };
}
