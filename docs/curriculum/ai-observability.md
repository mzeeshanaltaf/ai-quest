# AI Observability: curriculum spec

Content source of truth for Phases 21–23. Each lesson block below gives:
- the lesson ID and slug, and the `roadmapTopics` chips for the manifest,
- the Pathfinder **roadmap bite** (verbatim, from `data/roadmap.ts`, phase `dev-watchtower`, about lines 801–860),
- the **core explanation** (the lesson's "Explain" step expands on it),
- the points to cover,
- the **animation**,
- the **game** (ID, mechanics, scoring, data),
- ideas for the **checks**,
- the **key terms**.

Lesson anatomy and contracts are in [CLAUDE.md](../../CLAUDE.md). The format follows [ai-eval-security.md](ai-eval-security.md). Write in plain words for developers new to AI who have done the six earlier topics, or know their basics. AI Evaluation & Security checked the system **before release**; this topic watches it **in production**, where the questions are "what happened on this request?", "is it fast, affordable and working?" and "who did what?". Each lesson takes about 6–10 minutes and has 8–12 steps.

This is the **last topic of the AI Developer path**. Its final lesson closes the path as well as the topic.

## Topic hub copy
- **Title:** AI Observability. **Pathfinder island:** Watchtower (`dev-watchtower`). **Suggested duration:** none given by the roadmap; leave it blank, as `data/curriculum.ts` does now.
- **Summary (verbatim from Pathfinder):** "You can't fix what you can't see. Trace every LLM call, tool call and retrieval, watch latency, tokens and cost, and keep good logs, so your AI goes from a black box to full visibility."
- **Tools named by the roadmap:** LangSmith, Langfuse, Arize Phoenix, Cloud observability (AWS / Azure / GCP). All four are taught in A12, from verified entries in `FACTS.observabilityPlatforms`. Lesson code uses OpenTelemetry's Python API, which works with any of them; platform-specific snippets appear only in A12.
- **Diagram named by the roadmap:** "From black box to full visibility": `Traces | Metrics | Logs → OpenTelemetry → LangSmith | Langfuse | Arize Phoenix | Cloud`. It is the closing lesson (A12); B1 shows it in one line as the map of the topic.
- **Anti-patterns named by the roadmap:** none. The mentor (Argus) lines carry the advice: "Trace every request end to end: LLM calls, tool calls, retrieval and handoffs." (B1–B3), "Watch the numbers: latency, tokens, cost, and success and failure rates." (I5–I7), "Keep logs of errors, requests and tool calls. Audit logs show who did what." (B4, A10, A11), "Instrument with OpenTelemetry, then pick a platform: LangSmith, Langfuse, Arize Phoenix or your cloud." (I8, A9, A12). The welcome line ("Welcome to the Watchtower! From up here, nothing in your AI system stays hidden.") can open the hub.
- **Project named by the roadmap:** none. The closing lesson is built from the roadmap's diagram, not from an invented project (see "Why 12 lessons").
- **Level taglines:**
  - Beginner: "What happened on this one request?"
  - Intermediate: "Is it fast, affordable and working, for everyone?"
  - Advanced: "Can you replay it, prove who did it, and see it anywhere?"

## Lesson map
| # | Level | Slug | Title | roadmapTopics | Animation | GameId |
|---|---|---|---|---|---|---|
| 1 | beginner | `traces-and-spans` | Traces & spans | traces & spans | SpanWaterfall | `trace-detective` |
| 2 | beginner | `llm-tool-call-tracing` | LLM & tool call tracing | LLM & tool call tracing | AgentTraceTree | `span-inspector` |
| 3 | beginner | `retrieval-tracing` | Retrieval tracing | retrieval tracing | RetrievalSpan | `chunk-trail` |
| 4 | beginner | `error-request-logs` | Error & request logs | error & request logs | LogTrail | `log-sleuth` |
| 5 | intermediate | `latency` | Latency | latency | TailLatency | `p95-hunter` |
| 6 | intermediate | `token-usage-cost` | Token usage & cost | token usage & cost | TokenMeter | `spend-watch` |
| 7 | intermediate | `success-failure-rates` | Success & failure rates | success & failure rates | OutcomeFunnel | `alert-desk` |
| 8 | intermediate | `opentelemetry` | OpenTelemetry | OpenTelemetry | CollectorPipeline | `collector-config` |
| 9 | advanced | `genai-semantic-conventions` | GenAI semantic conventions | GenAI semantic conventions | SharedNames | `attribute-fixer` |
| 10 | advanced | `tool-logs` | Tool logs | tool logs | ToolLedger | `replay-desk` |
| 11 | advanced | `audit-logs` | Audit logs | audit logs | HashChain | `audit-trail` |
| 12 | advanced | `full-visibility` | From black box to full visibility | from black box to full visibility | FullVisibility | `night-shift` |

**Why 12 lessons, and why this order:** the roadmap has 11 subtopics in 4 groups (Traces, Metrics, Logs, OpenTelemetry), a diagram and no project. Each subtopic gets one lesson, and the diagram becomes the twelfth, as RAG's diagram became its B1. Here it goes **last**, not first: its final stage is choosing a platform, which only makes sense once the learner knows what the platform has to store. B1 shows the diagram in one line as the topic's map. The levels are 4, 4 and 4, and the groups are **regrouped by scope**:
- **Beginner** answers questions about **one request**: the three tracing lessons, plus **error & request logs**, because a request ID joining a log line to its trace is the everyday companion of a trace. It ends with the learner able to explain one bad answer from its trace and logs.
- **Intermediate** looks at **every request**: latency, token usage & cost, success & failure rates, then **OpenTelemetry**, which explains how all those spans and numbers are produced, sampled and shipped at scale. OpenTelemetry sits here, after the learner has used its output, because sampling and cardinality only matter once there is a lot of telemetry.
- **Advanced** is about **agents, accountability and portability**: the **GenAI semantic conventions** (right after OpenTelemetry, which they build on), **tool logs** (replaying what an agent did), **audit logs** (proving who did it), and the closing lesson, which wires every signal through OpenTelemetry to a platform and runs a night of incidents through it.
- The Logs group is split: request and error logs belong with a single request (Beginner); tool logs and audit logs need agents, approvals and the acting user, so they come after the standards (Advanced).

**Overlap with earlier topics:** earlier topics promised this one several things. Keep each promise in one line instead of re-teaching:
- LLM Fundamentals I6 (time to first token, prefill and decode) and I11 (finish reason, usage fields) are the raw material of I5 and B2.
- RAG B1 ("which stage broke?") and A14 (offline retrieval metrics) become B3's production question; RAG A15 named retrieval tracing as what comes next.
- AI Agents B4 said "AI Observability uses traces of the actions instead" of the model's reasoning: B2 and A11 deliver it. AI Agents I10 (log a give-up), I11 (an audit log of every approval) and A13 (the Agents SDK's tracing) are picked up in B4, A11 and B2.
- AI Application Engineering B3 put the request ID in the error body "to link the user's report to the server log": B4 follows that link. Its A13 gateway usage log and A14 cost per tenant are I6's starting point, and its simulator's p50/p95 (I6, I10) are I5's.
- AI Evaluation & Security I9 warned that logs and traces leak (B2, B4, I8 handle redaction); A14 said traces are captured here (B2); A15 named audit logs (A10–A11); A17 left "continuous evaluation in production" to this topic (I7, A12). B4 there mentioned monitoring repeated jailbreak attempts (I7's alerts).

**Overlap with later topics:** none on the AI Developer path. A12 closes the path: the hub shows "Path complete" and links to Pathfinder for the other paths.

## The running example: Acme Assist in production
**Acme Assist** (from AI Application Engineering, tested in AI Evaluation & Security) is live and serving its tenants. Customers write in: "it took 14 seconds and gave me the wrong return date", "the bot said my refund was done but it wasn't", and the finance team asks why yesterday's bill doubled. This topic is about seeing inside the running product, so no new company is introduced.

This topic reuses the earlier topics' data read-only and adds production telemetry:
- `data/scenarios/acme.ts` (shop facts and rules), the RAG corpus (`data/topics/rag/`, with document versions and the archived 2024 returns policy), the agents world, tools and tasks (`data/topics/ai-agents/`), Acme Assist's tenants, users, plans and product data (`data/topics/ai-app-engineering/`), and the eval & security material where a lesson needs it (judge verdicts for online evaluation, PII detectors). If importing another topic's data folder proves awkward, move the shared part to `data/scenarios/` and log it, as earlier phases did.
- `data/topics/ai-observability/traffic.ts`: the **traffic day** configuration: a seed, the request mix by tenant, feature and model, the stored replies and token counts per reply kind, user feedback labels, and the **incident schedule**.
- `data/topics/ai-observability/traces.ts`: hand-picked requests and agent runs for the Beginner games, each from a stored policy so it runs through the real engines.
- `data/topics/ai-observability/tickets.ts`: support tickets that quote request IDs from the traffic day.
- `data/topics/ai-observability/incidents.ts`: the labelled incidents (what happened, when, which slice) used to score alerts and the closing lesson.
- `data/topics/ai-observability/toolRuns.ts`: a week of agent runs for the tool log, including the wrong-order refund and five similar runs.
- `data/topics/ai-observability/auditLog.ts`: the disputed-refund audit log, with one seeded tampering and one superseded policy.

**The traffic day** (proposal: 2026-11-23, 00:00–24:00 UTC, a few days after the launch at AI Application Engineering's fixed "now") has about 2,000 requests across `t-acme`, `t-bikes`, `t-books` and `t-gear`, on three features: **reply** (customer chat), **knowledge** (RAG answers) and **ops** (the refund and order agent). Its incidents happen at fixed times:
| Time (UTC) | Incident | What shows it |
|---|---|---|
| 10:00–10:40 | Provider A slows down (time to first token triples) | p95 TTFT, the fallback rate |
| 13:00 | Reply prompt v8 ships and doubles the reply length | output tokens and cost per request for one prompt version |
| 14:30 | A `t-bikes` script calls the ops agent in a loop | spend and calls per tenant |
| 15:00–16:30 | The reranker times out and the pipeline silently falls back to "no rerank" | no errors; judged quality on the sampled traffic drops |
| all day | The archived 2024 returns policy is reachable for German questions (a missing filter) | retrieval spans; wrong-answer tickets |
| 17:20 | The ops agent refunds A-10243 instead of A-10234 | the tool log; a support ticket |

Use "Acme" only, as in the earlier topics. Other tenants are described by kind with IDs, users and customers are IDs, and every external address uses a reserved `.example` domain. Nothing reads `Date.now()`: the traffic day runs on a simulated clock.

## The observability engine (`lib/obs/`)
Observability is about **reading what a system already did**. So the rule is simple: the traffic is simulated, the telemetry is real. Requests run through the earlier engines (`lib/appeng/api.ts`, `lib/rag/pipeline.ts`, `lib/agents/runtime.ts`, `lib/appeng/gateway.ts`), and `lib/obs/` records them as spans, log records, metric points, tool-log records and audit entries. Every waterfall, critical path, percentile, cost total, success rate, alert, sampling decision, query result, convention check, replay and hash-chain verdict a learner sees is computed. Tests assert that every authored expectation ("p95 TTFT crosses the target at 10:05", "this alert set catches all four incidents with two false pages", "entry 7 is the first broken link") equals what the engine computes.

**What is authored or simulated, and labelled so:** model replies, token counts per reply kind, timing parameters (from `lib/latency.ts`, plus seeded jitter), prices (`FACTS.examplePrice`), provider slowdowns and failures, user feedback, and judge verdicts on sampled traffic. Everything that shows them carries the Illustrative tag: "Simulated traffic: requests, replies, timings and prices are generated from a seed. The traces, metrics, logs, alerts and checks are computed."

| Module | What it does | Phase |
|---|---|---|
| `types.ts` | `Span`, `SpanEvent`, `SpanLink`, `Trace`, `Resource`, `LogRecord`, `MetricPoint`, `Histogram`, `ToolLogRecord`, `AuditEntry`, `Incident` | 21 |
| `trace.ts` | trace and span IDs from a seeded generator in W3C format; `traceparent` encode, parse and validate; tree building from parent IDs; validation (orphans, missing root, a child outside its parent's time labelled "clock skew", spans never ended); self time; parallel detection; the **critical path**; waterfall layout; span links | 21 |
| `instrument.ts` | turns runs of the earlier engines into spans: API pipeline stages, retrieval (raw and rewritten query, filters, k, index and document versions, ranks and scores before and after reranking, which chunks reached the prompt), agent loops and handoffs (LLM spans with model, parameters, tokens, finish reason and TTFT event; tool spans with arguments, result and status), gateway calls; timings from `lib/latency.ts` with seeded jitter; a **content-capture policy** (full, redacted with the PII detectors from `lib/evalsec/guardrails.ts`, off) | 21 |
| `logs.ts` | structured log records with levels and correlation fields (request ID, trace ID, tenant, user, route, model, prompt version); an unstructured line view for comparison; a small query (field filters, time range, group by, count); error fingerprints (type plus normalised message); redaction before write | 21 |
| `traffic.ts` | the traffic day: generates the requests from the seed, runs them through `instrument.ts`, and applies the incident schedule; deterministic for a seed; cached per session so games don't regenerate it | 21 |
| `metrics.ts` | exact percentiles from raw values (nearest rank); explicit-bucket histograms, percentile estimates from buckets, merging histograms (and why averaging percentiles is wrong); means; rates over windows; group by attribute; **series cardinality**; exemplars (a metric point that carries a trace ID) | 22 |
| `spend.ts` | tokens from LLM spans (input, cached, output) turned into cost with `lib/appeng/cost.ts` and `FACTS.examplePrice`; totals by tenant, feature, model and prompt version; cost per successful task; baselines and the ratio to baseline; reconciliation against a stored provider usage report (finds untracked calls) | 22 |
| `outcomes.ts` | the success rule per feature from span and log fields; hard failures (errors, timeouts, 429s) and soft failures (refusals, validation retries, fallbacks, empty retrieval, step-limit stops, escalations, thumbs-down); agent runs by stop reason; **online evaluation** on a seeded sample with stored judge verdicts (`lib/evalsec/judge.ts`); SLOs, error budgets and burn rate | 22 |
| `alerts.ts` | alert rules (threshold, ratio to baseline, burn rate, sampled-quality drop) with windows and "for" durations, evaluated over the traffic day's series; fired and resolved times; matched to the labelled incidents: caught, missed, false pages, time to detect | 22 |
| `otel.ts` | an in-memory pipeline shaped like OpenTelemetry's: resource attributes; tracer; span processors (simple, batch); samplers (always on, trace-ID ratio, parent-based); export as OTLP-shaped JSON; a **Collector** with receivers, processors (batch, attribute redaction and deletion, filter, **tail sampling** policies) and exporters to in-memory backends; dropped-telemetry counts; stored-span cost (Illustrative) | 22 |
| `semconv.ts` | the GenAI conventions as data from `FACTS.genaiSemconv` (pinned version, span names per operation, attribute names, types and requirement levels, opt-in content attributes, metric names); a span validator; an ad-hoc → conventional mapper (as a Collector transform would do it); a generic backend view that reads **only** conventional names | 23 |
| `toolLog.ts` | complete tool-call records (including blocked and failed calls) with trace ID, run, agent, acting user, tool, redacted arguments, result or error, duration, idempotency key and approval reference; queries; **replay** through `lib/agents/runtime.ts` with every tool stubbed by its recorded result; run diffs | 23 |
| `audit.ts` | an append-only audit log with a **hash chain** (SHA-256); verification that reports the first broken entry, gaps and reordering; "on behalf of" chains (agent → user → approver → policy version); queries | 23 |
| `incident.ts` | the closing lesson: turns the learner's stage picks into a telemetry configuration (spans, capture policy, sampling, metrics, logs, export) and runs the night's incidents through the other modules; per incident: detected, diagnosable (the data needed survived sampling and capture), personal data stored, telemetry cost | 23 |

**Hashing:** use a small pure TypeScript SHA-256, tested against the standard test vectors, so it is synchronous and works outside secure contexts. Web Crypto's `crypto.subtle.digest` is the alternative if async proves easy; log the choice.

**Seeds and repeats.** The traffic day, jitter, sampling decisions and judged samples come from fixed seeds, so the same setting always gives the same result and tests can prove the targets.

**Bundle:** the traffic material and engine are imported only by games, animations and reviews (all lazy), never by the topic manifest. Generating the traffic day must stay fast on a phone (budget: under 300 ms on a mid-range device; measure in Phase 21 and reduce the request count if needed, logging it).

## General game rules
Everything in the earlier topics' general game rules still holds ([llm-fundamentals.md](llm-fundamentals.md#general-game-rules) through [ai-eval-security.md](ai-eval-security.md#general-game-rules)): 1–3 minutes, score/max, feedback after every answer, the Illustrative tag, no free-text grading, canned model text that reads like the real thing. AI Observability adds:
- **The traffic is simulated; the telemetry is real.** The learner plays the on-call developer: reads a waterfall, builds a log query, groups a metric, sets an alert, configures sampling, replays a run or verifies a chain, and the engine computes the answer.
- **Find it in the data.** When a learner gets something wrong, show the span, log line, metric point, tool-log record or audit entry that settles it, marked with an icon and a label, not only a color.
- **Private by default.** No game rewards full prompts with personal data in production telemetry, secrets or keys in spans or logs, user IDs as metric attributes, sampled tool logs, or an audit log the app can rewrite.
- **Targets pull against each other.** Tuning rounds balance seeing more against storing and paying less, and catching incidents against paging people for nothing. Tests prove at least one setting meets every target.
- **Code samples:** Python first, at most 15 lines, using OpenTelemetry's Python API and SDK. Attribute and span names come from `FACTS.genaiSemconv`, package and environment-variable names from `FACTS.otel`, platform names from `FACTS.observabilityPlatforms`, never hard-coded in a lesson. The W3C `traceparent` format, HTTP status codes and SHA-256 are stable standards and may be written directly.
- **The roadmap's platforms, evenly.** LangSmith, Langfuse, Arize Phoenix and cloud observability are named because the roadmap names them. Present them as options with verified one-line facts, never ranked. Screens in animations and games are generic "a platform" views: no logos, no copies of a product's interface. Other tools appear only as examples from `data/facts.ts`.
- **Refreshers:** link in one line instead of re-teaching: LLM Fundamentals I6 (TTFT), I11 (finish reason, usage); Prompt Engineering A10 (prompt versioning); RAG B1 (pipeline stages), I10 (filters), A12 (reranking), A14 (retrieval evaluation); AI Agents B3–B4 (loop, ReAct), I10 (retries), I11 (approval), A13 (Agents SDK); AI Application Engineering B2 (streaming), B3 (errors and request IDs), I10 (rate limits), A11 (tenants), A13 (gateway usage log), A14 (cost); AI Evaluation & Security B2 (judges), I7 (RAG evaluation), I9 (leakage), I10 (acting user), A12–A15 (agent evaluation, tool abuse), A17 (regression testing).

---

# Beginner: "What happened on this one request?"

## B1. Traces & spans: `ai-observability/beginner/traces-and-spans`
**Roadmap bite:** "A trace is the whole story of one request; each step inside it (a model call, a tool call, a search) is a timed span."

**Explain:** A customer writes: "Acme Assist took 14 seconds and then gave me the wrong return date." Your server shows a request came in and a reply went out. What happened in between? A **trace** records the whole story of one request, and it is made of **spans**, one per step: the API handler, the retrieval, each model call, each tool call. Each span has a name, a start and an end, a status (ok or error), **attributes** (details such as the model or the order ID) and a **parent**, the span that started it. Together the spans form a tree, and drawn against a timeline they form a **waterfall** that shows at a glance where the time went and where it broke. Every span carries the same **trace ID**, and when the request crosses to another service, the trace ID travels with it in a header so the pieces join up. Traces are one of three signals: **logs** record events, **metrics** count things over time, and **traces** show how one request flowed. The roadmap calls putting them together going "from a black box to full visibility" (A12).

**Analogy:** a parcel's tracking page. One tracking number (the trace ID), a scan at every stop (the spans) with times and places, and you can see where the parcel sat for three days.

**Cover:**
- Mentor line: "Trace every request end to end: LLM calls, tool calls, retrieval and handoffs."
- Span anatomy: name, trace ID, span ID, parent span ID, start and end, status, attributes, **events** (a timestamped note inside a span, such as "first token received" or an exception).
- The root span; children; siblings that run in parallel overlap in time, sequential ones don't.
- Reading a waterfall: the total duration, **self time** (time in a span not covered by its children), and the **critical path** (the chain of spans that decided the total; speeding up a span off the path changes nothing).
- Context propagation: the W3C `traceparent` header, `00-<trace id>-<parent span id>-<flags>`, shown with a real example. Background jobs start their own trace and point back with a **span link**.
- The three signals, one line each, and the roadmap's diagram as the topic's map (A12).
- Busy systems keep only a share of traces (sampling, I8); errors and slow requests are the ones worth keeping.
- Code (Python, ≤ 15 lines): nested spans for the handler, the retrieval and the model call with OpenTelemetry's API, and two attributes. One line: "The standard behind this API is I8."

**Animation (`SpanWaterfall`):**
- A request enters. Spans appear as bars on a timeline as they start, nested under their parents: `POST /chat` → `retrieve` → `chat` → `get_order` → `chat`.
- `get_order` ends with a timeout (error icon and label); a retry span follows and succeeds.
- The critical path is outlined (labelled "critical path"); a side panel opens one span's attributes.
- A `traceparent` header travels from the API box to the agent-service box, and the second service's spans join the same tree.
- Spans from `instrument.ts`, layout and critical path from `trace.ts` (timings Illustrative).

**Game: Trace Detective (`trace-detective`):**
- **Round 1, read the waterfall:** 3 traces of slow or broken requests, 2 questions each. Tap the span that answers: where did the time go (most self time); what failed first (the earliest error); which speed-up would shorten the request (the biggest span on the critical path; a bigger span off the path is the trap); which step ran in parallel with the stock check. Computed by `trace.ts`.
- **Round 2, join the pieces:** 3 traces that came out broken. Pick the cause from 3, with the symptom computed by `trace.ts`'s validation: the agent service's spans form a separate trace (the HTTP call didn't forward `traceparent`); a background job's spans have no connection to the upload request (no span link); a child span starts before its parent on another host (clock skew: trust the parent link, not the timestamps).
- Score: 6 + 3. max = 9.

**Checks:**
- MCQ: what does the trace ID let you do? (find every span of one request, across services)
- True/false: "Making any slow span faster shortens the request." (false: only spans on the critical path)
- MCQ: a span's parent lives in another service. What carries the connection? (the trace context header, `traceparent`)

**Key terms:** trace, span, waterfall, critical path, context propagation.

## B2. LLM & tool call tracing: `ai-observability/beginner/llm-tool-call-tracing`
**Roadmap bite:** "Recording every prompt, model reply, tool call and agent handoff with its inputs, outputs and timing, so you can see where a run went wrong."

**Explain:** An agent run is a loop of model calls and tool calls (AI Agents B3), and when it goes wrong the answer is in the sequence. Give each step its own span. An **LLM span** for every model call records the model, the parameters, input and output token counts, the finish reason, the time to first token and, if you choose, the messages. A **tool span** for every tool call records the tool, the arguments, the result or error, and how long it took. An **agent span** wraps the whole run, and a handoff to another agent shows up as a child agent span. Now "the agent refunded the wrong order" becomes readable: the third model call saw `get_order` return A-10234, then called `issue_refund` with A-10243. Recording prompts and replies is what makes AI traces useful, and also what makes them risky: they hold customer messages, personal data and sometimes secrets. So decide what to capture on purpose: in production, record messages redacted or not at all by default, turn full content on for development and for sampled, approved debugging, and limit who can read traces, like any other production data (AI Evaluation & Security I9).

**Analogy:** an aircraft's flight recorder: what was said in the cockpit and what the controls did, all on one timeline.

**Cover:**
- Refreshers in one line: AI Agents B3–B4 (the loop; traces of actions, not the model's reasoning), A13 (the Agents SDK's built-in tracing, `FACTS.frameworks.openaiAgentsSdk`); LLM Fundamentals I11 (finish reason, usage); AI Application Engineering B2 (streaming).
- An LLM span: provider, requested model and the model that answered, parameters, input, cached and output tokens, finish reason (finished, hit the token limit, called a tool, filtered), time to first token as an event, the prompt version (Prompt Engineering A10).
- A tool span: name, arguments, result, error as the span's status. The next LLM span shows what the model did with the error.
- Agent and handoff spans: one per agent turn; a handoff shows which agent took over.
- A streamed call is one span; an event marks the first token.
- Instrumentation libraries for provider SDKs and agent frameworks create these spans for you (`FACTS.otelGenaiInstrumentation`, examples only). The standard names for these attributes are A9.
- Content capture: off, redacted or full; who can read traces; how long they are kept.
- Code (Python, ≤ 15 lines): a tool call wrapped in a span that records the tool name, the arguments and the outcome, with the error recorded on failure.

**Animation (`AgentTraceTree`):**
- The ops agent handles "Please refund my boots from A-10234." A tree grows: the agent span → `chat` (decides to call `get_order`) → `get_order` → `chat` → `issue_refund`.
- Each span opens briefly to show its attributes. In the bad run, `issue_refund`'s `order_id` reads A-10243, marked with a warning icon and "differs from the order `get_order` returned".
- A content-capture switch: "full" shows the customer's email address in the input message; "redacted" shows `[email]` in its place.
- The run comes from `lib/agents/runtime.ts` with a stored policy, recorded by `instrument.ts`.

**Game: Span Inspector (`span-inspector`):**
- **Round 1, find where it went wrong:** 3 agent runs with bad outcomes. Tap the span where it went wrong, then pick the kind from 4: wrong tool argument; tool error ignored (the model answered as if the call worked); reply cut off (finish reason "hit the token limit"); handed off to the wrong agent. 1 point for the span and 1 for the kind; the traces come from stored policies through `lib/agents/runtime.ts`, and the expected span is checked in tests.
- **Round 2, what to capture:** 5 fields of a production LLM or tool span. Pick capture, redact or drop: token counts (capture); model and finish reason (capture); the customer's message (redact); the API key a tool received in its headers (drop); the full text of a staff-only document passed to the model (drop: keep its ID). `instrument.ts` shows the stored span under the learner's policy.
- Score: 6 + 5. max = 11.

**Checks:**
- MCQ: the agent says "Refund issued", but no refund exists. Where do you look first? (the tool spans: was `issue_refund` called, and what did it return?)
- True/false: "Production traces should always store full prompts and replies." (false: they hold personal data; capture on purpose and redact)
- MCQ: a reply stops mid-sentence. Which attribute explains it? (the finish reason: it hit the token limit)

**Key terms:** LLM span, tool span, agent span, finish reason, content capture.

## B3. Retrieval tracing: `ai-observability/beginner/retrieval-tracing`
**Roadmap bite:** "Logging the query and the exact chunks the retriever returned, so a bad answer can be traced back to bad retrieval."

**Explain:** When a RAG answer is wrong, the first question is: did the model have the right evidence? (RAG B1 asked "which stage broke?"; AI Evaluation & Security I7 split retrieval failures from generation failures.) Offline evaluation answers that for your test set. In production you need it for the question a real customer asked yesterday. A **retrieval span** records the query as received and the query actually searched (after any rewriting), the filters applied (tenant, access level, language, status), the index and embedding-model version, k and the score threshold, and the results: chunk and document IDs, document versions, scores and ranks, before and after reranking, and which chunks made it into the prompt. With that, "the bot said returns are 14 days" takes a minute to explain: for German questions, the archived 2024 policy came back at rank 1 because the `status: current` filter was missing. Store IDs and versions rather than full chunk text: the text is already in your index, traces stay smaller and safer, and the version tells you exactly what the model read, even after the document has changed.

**Cover:**
- Refreshers in one line: RAG B1 (stages), I10 (filters), A12 (reranking), A14 (offline retrieval metrics); AI Evaluation & Security I7.
- What to record: raw and rewritten query, embedding model and index version, filters, k, threshold, results with IDs, versions, scores and ranks, reranker ranks in and out, and the chunks that survived trimming into the prompt.
- IDs and versions instead of full text: size, privacy, and reproducing yesterday's results after a re-index.
- Empty retrieval (nothing above the threshold) is worth counting (I7).
- The filters on the span prove that a permission filter ran (AI Evaluation & Security I10).
- From a bad trace to a test: the question joins the RAG test set (AI Evaluation & Security B1, A17).
- Code (Python, ≤ 15 lines): a retrieval span with the query, filters and k, and the returned IDs and scores as attributes in the app's own namespace (A9 explains namespaces).

**Animation (`RetrievalSpan`):**
- A customer asks in German how long they have to return boots. The retrieval span opens: the query, then a row of filter chips, then the ranked results with scores.
- Rank 1 is `returns-policy-2024` (archived), marked with a warning icon and "archived document"; the answer says 14 days (struck through).
- The missing `status: current` chip is added; replaying the same query puts `returns-policy-de` first, and the answer says 30 days (tick).
- Retrieval runs through `lib/rag/pipeline.ts`; the span comes from `instrument.ts`.

**Game: Chunk Trail (`chunk-trail`):**
- **Round 1, which stage broke:** 6 production traces of wrong or weak answers, each with its retrieval span and LLM span. Pick from 6: evidence not retrieved; wrong filter (archived, wrong language or wrong access level); the reranker pushed the evidence out of the top k; the evidence was retrieved but trimmed before the prompt; retrieval was fine and the model ignored it; a correct "I don't know" (no evidence exists). Computed from the spans by `instrument.ts` and the diagnosis rule in `lib/evalsec/ragEval.ts`, extended with the trimming and reranking cases.
- **Round 2, what to record:** 3 investigations, each needing one field the draft retrieval span lacks. Pick it from 5: "prove the tenant filter ran" (filters); "reproduce yesterday's results after a re-index" (index and document versions); "did reranking help?" (ranks before reranking). Distractors: the full chunk text (large and risky) and the user's email address.
- Score: 6 + 3. max = 9.

**Checks:**
- MCQ: what should a retrieval span record to trace a wrong answer? (the query, the filters, and the returned chunk IDs with versions and scores)
- True/false: "Store the full text of every retrieved chunk on the span." (false: IDs and versions are usually enough, and text adds size and risk)
- MCQ: the right chunk is at rank 1, but the answer is wrong. Where is the problem? (generation)

**Key terms:** retrieval span, query rewrite, document version, empty retrieval, rank.

## B4. Error & request logs: `ai-observability/beginner/error-request-logs`
**Roadmap bite:** "One line per event: what was asked, by which user or tenant, what happened, and any error, with a request id to search by."

**Explain:** Traces show the shape of a request. Logs are the written record of events, and they're usually where you search first when a ticket says "it failed at 14:32". Good logs are **structured**: one JSON object per event with fixed fields (time, level, request ID, trace ID, tenant, user, route, model, prompt version, status, duration, error code), not a sentence you'll try to grep later. A **request log** line per request gives you a searchable record of everything that happened; an **error log** line adds the error type, the message and where it came from. The **request ID** ties it together: it is in the error the user sees (AI Application Engineering B3), in every log line, and on the trace, so a support ticket leads straight to the right trace. **Levels** (debug, info, warning, error) keep production readable. Logs are data too: redact personal data before writing, never log keys or tokens, and log what you'll need rather than everything the model said. And group repeated errors by **fingerprint**, so 3,000 identical timeouts show up as one problem with a count, not 3,000 lines.

**Analogy:** a ship's log: one dated entry per event in the same format every time, so anyone can find what happened at 14:32.

**Cover:**
- Mentor line: "Keep logs of errors, requests and tool calls."
- Refresher in one line: AI Application Engineering B3 (the error body with a request ID; details logged on the server).
- Structured vs unstructured; consistent field names (A9 shows standard names for the AI fields).
- Request-log fields and error-log fields; which level for what.
- Correlation: request ID and trace ID on every line; jumping from a log line to its trace.
- AI fields worth logging: model, prompt version, tokens, finish reason, fallback used, cache hit, guardrail decisions.
- Redaction before writing (AI Evaluation & Security B5, I9); never keys, tokens or passwords; a retention period.
- Error fingerprints: error type plus a normalised message (IDs and numbers removed).
- Code (Python, ≤ 15 lines): a logger that writes one JSON line with the request ID, trace ID, tenant and outcome, with email addresses redacted.

**Animation (`LogTrail`):**
- A wall of free-text log lines scrolls; a search for one customer's problem finds nothing useful.
- The same events as structured rows. A filter `tenant = t-bikes, level = error, route = /chat` narrows them to 3 rows; one row's request ID matches the support ticket, and a link opens its trace.
- 3,000 `provider_timeout` rows collapse into one group with a count.
- One row shows `customer_email: [redacted]`.
- Rows from `logs.ts` over the traffic day.

**Game: Log Sleuth (`log-sleuth`):**
- **Round 1, fix the line:** 5 log lines. Pick the problem from 5: free text (can't filter by tenant); no request ID (can't join it to the ticket or the trace); the provider API key in the line; a customer's card number in the logged message (redact it); nothing wrong.
- **Round 2, find it in the logs:** a support ticket ("request `req_…` failed at 14:32 for `t-bikes`") and the traffic day's logs. Build a query from field chips to answer 3 questions: what error this request got; how many other `t-bikes` requests failed the same way that hour; which error group is the largest today. `logs.ts` runs every query, so a wrong query shows its real (wrong) result.
- Score: 5 + 3. max = 8.

**Checks:**
- MCQ: why put the request ID in the error the user sees? (it leads support straight to the log lines and the trace)
- True/false: "Logging every prompt and reply in full is the safest choice." (false: logs then hold personal data)
- MCQ: 3,000 identical timeout errors fill the log. What helps? (grouping errors by fingerprint)

**Key terms:** structured log, request ID, log level, error fingerprint, redaction.

## Beginner review (`ai-observability/beginner`)
10 mixed questions covering B1–B4: MCQ, true/false and one `order` question (following a support ticket: the request ID from the user's error → the log line → the trace → the failing span → its attributes). Include one critical-path item, one content-capture item, one retrieval diagnosis and one structured-log item.

---

# Intermediate: "Is it fast, affordable and working, for everyone?"

## I5. Latency: `ai-observability/intermediate/latency`
**Roadmap bite:** "How long users wait: time to first token and to the full reply. Watch the slow tail (p95), not just the average."

**Explain:** "Acme Assist is slow" can mean different things. For a streamed reply, what users feel first is **time to first token** (TTFT): how long before anything appears. Then the reply streams at some speed, and the **total time** is when it finishes. For an agent, the total is the sum of the model and tool calls on the critical path (B1). Measure each of these, per route, model, tenant and prompt version. And don't trust the average: if 95 requests take 2 seconds and 5 take 30, the average is 3.4 seconds, which describes nobody. Use **percentiles**: p50 for the typical request, p95 and p99 for the slow **tail**, where your unhappiest users are. Latency is recorded in **histograms**, because you can't keep every value forever; a percentile read from a histogram is an estimate, only as precise as its buckets, and you can't average two servers' p95s (merge their histograms instead). Then set a target, such as "p95 TTFT under 2 seconds", and alert when you miss it (I7).

**Analogy:** a restaurant's "average wait" looks fine while one table in twenty waits an hour. Those are the reviews you'll read.

**Cover:**
- Mentor line: "Watch the numbers: latency, tokens, cost, and success and failure rates."
- Refreshers in one line: LLM Fundamentals I6 (prefill and decode), AI Application Engineering B2 (streaming), I6 and I10 (the simulator's p50 and p95; queueing behind rate limits).
- TTFT, output speed (tokens per second), total time, and time waiting in a queue before the call.
- What drives each: input length and prompt caching (TTFT); output length (total); model size; provider load; retries and fallbacks (they add their own time); retrieval and tool calls on the critical path.
- Mean vs percentiles; p50, p95, p99; why each agent step adds its own tail.
- Histograms and buckets; estimates from buckets; merging, not averaging, percentiles.
- Slices: one tenant with very long documents can hide inside the total.
- **Exemplars**: a point on a latency chart that carries a trace ID, so a slow bar opens a slow trace.
- Code (Python, ≤ 15 lines): recording TTFT and total time into histograms with route and model attributes.

**Animation (`TailLatency`):**
- 200 request dots fall into a histogram. Lines mark the mean, p50, p95 and p99.
- At 10:00 Provider A slows down: the tail stretches, the mean barely moves, and p95 crosses the target line (alarm icon and label).
- A split view: a request with a long reply has a fine TTFT but a long total.
- An exemplar dot in the tail opens its trace (B1's waterfall).
- Computed by `metrics.ts` over the traffic day.

**Game: P95 Hunter (`p95-hunter`):**
- **Round 1, read the numbers:** 4 latency panels from the traffic day. One decision each: which number says how most users wait (p50); whether the target "p95 TTFT under 2 s" is met; what the average hides here (a slow tail of 5% at 30 s); whether the average of three servers' p95s is the overall p95 (no: `metrics.ts` shows the merged value next to it).
- **Round 2, find the slow slice:** the day misses its p95 TTFT target. Group by dimension chips (route, model, tenant, prompt version, cache hit); `metrics.ts` computes p95 per group live. For 3 slow periods, find the slice and pick the fix from 3: a tenant with very long documents (trim or summarise context for that tenant); the prompt version that broke the cached prompt prefix (restore the stable prefix); the requests that waited for Provider A before falling back (a shorter timeout before the fallback). 1 point for the slice and 1 for the fix.
- Score: 4 + 6. max = 10.

**Checks:**
- MCQ: what does p95 latency mean? (95% of requests were at least this fast)
- True/false: "If the average latency is fine, users are fine." (false: the average hides the tail)
- MCQ: users say the chat "feels frozen", but replies finish on time. Which measure do you look at? (time to first token)

**Key terms:** time to first token, percentile, tail latency, histogram, exemplar.

## I6. Token usage & cost: `ai-observability/intermediate/token-usage-cost`
**Roadmap bite:** "Tokens in and out per request, turned into money per user, feature and day, so a runaway bill shows up early."

**Explain:** Every LLM span reports tokens (B2): input, output, and often cached input. Multiply by the model's prices and you have the cost of the call; add up a trace and you have the cost of the request; add up a day by tenant, feature, model and prompt version and you know the bill before the provider sends it. AI Application Engineering A14 used these numbers to *cut* cost. Here you *watch* them, because cost changes without anyone deciding it should: a prompt change doubles the reply length, an agent starts looping, a script hammers one tenant's key, a model alias moves to a pricier version. Take token counts from the provider's usage in each response, attribute every call to a tenant and a feature, check your totals against the provider's usage report, and alert on **change**, not only on a monthly total: "today `t-bikes` is spending 6× its usual" catches a loop within hours instead of at month end. And watch **cost per successful task**: cheap calls that fail and retry aren't cheap.

**Cover:**
- Refreshers in one line: LLM Fundamentals I11 (usage fields), AI Application Engineering A13 (the gateway's usage log), A14 (the cost formula, levers, unit economics).
- Where counts come from: the provider's usage (authoritative) vs your own estimate (AI Agents' "about 4 characters per token"). Some providers report cached and reasoning tokens separately and price them differently (`FACTS.providers`, `FACTS.promptCaching`, `FACTS.reasoning`).
- Attribution: tenant, feature, route, model, prompt version, agent run. Cost per request, per successful task, per tenant against its plan.
- Prices kept in one dated place (`FACTS.examplePrice`, Illustrative), so costs can be recomputed when prices change.
- Anomalies: compare with a baseline (the same hour last week); per-tenant budgets stop spend (AI Application Engineering A13), alerts tell you about it.
- Reconciliation: a gap between your total and the provider's report means untracked calls (embeddings, retries, background jobs).
- User IDs go on traces and logs, not on metrics (I8 explains cardinality); aggregate cost metrics by tenant and feature.
- Code (Python, ≤ 15 lines): cost from a span's token attributes and a price table, added to a counter with tenant and feature attributes.

**Animation (`TokenMeter`):**
- An LLM span emits a stack of token chips (input, cached, output), which become a cost coin, which drops into the day's stacked bars by feature.
- At 13:00 reply prompt v8 ships: the reply bars grow, and a marker reads "2.1× baseline" (warning icon).
- At 14:30 the `t-bikes` loop starts: its tenant bar spikes and an alert fires.
- Computed by `spend.ts` (prices Illustrative).

**Game: Spend Watch (`spend-watch`):**
- **Round 1, why did it cost more?** 5 cost spikes, each with its breakdown (tokens by segment, calls per request, model mix, request count). Pick the cause from 5: replies got longer (a prompt change); more calls per request (an agent loop or retries); a shift to a pricier model (a fallback or an alias update); more traffic (cost per request is flat: not a problem); fewer cached tokens (the cached prefix broke). Computed by `spend.ts`.
- **Round 2, set the spend alerts:** choose rules (a monthly total threshold; a daily spend per tenant against its baseline; cost per successful task per feature) and their thresholds. `alerts.ts` replays two weeks with 3 labelled cost incidents. Three targets: all 3 caught; each caught within 2 hours; no more than 2 false alarms. 1 point per target.
- Score: 5 + 3. max = 8. Tests prove a rule set meets all three, and that the monthly total alone catches none in time.

**Checks:**
- MCQ: where should token counts come from? (the provider's usage in each response)
- True/false: "A monthly budget alert is enough to catch a runaway agent." (false: it fires too late; alert on change against a baseline)
- MCQ: cost per request is flat, but the bill doubled. Why? (traffic doubled)

**Key terms:** token usage, cost attribution, cost per successful task, spend anomaly, baseline.

## I7. Success & failure rates: `ai-observability/intermediate/success-failure-rates`
**Roadmap bite:** "The share of requests and agent runs that finish well versus error out, time out or get a thumbs-down."

**Explain:** A request can fail loudly, with an error, a timeout or a 429. Or it can fail quietly: it returned 200, but the reply was a refusal, an "I don't know" when the answer existed, JSON that failed validation and needed a retry, a fallback to a weaker model, an agent run that hit its step limit, or a customer who clicked thumbs-down and asked for a person. Count both kinds. Define **success** per feature, as a rule code can check on every request: for the reply feature, "a 2xx, validated, no fallback, not escalated, no thumbs-down"; for the refund agent, "stopped because it was done, and the ledger matches" (AI Evaluation & Security A12). Then watch the **rates** over time and by slice, set a target, such as 99% success over 28 days (an **SLO**), and alert when you're using up the allowed failures (the **error budget**) too fast. Some failures have no signal at all: when the reranker silently falls back, answers just get worse. For those, score a small **sample** of live traffic with the same judge and rubric you use offline (AI Evaluation & Security B2). Every failure you find becomes a test case (AI Evaluation & Security A17).

**Cover:**
- Refreshers in one line: AI Application Engineering B3 (the error taxonomy), AI Agents I10 (retries and giving up), AI Evaluation & Security A12 (task success), B2 (judges), A17 ("continuous evaluation in production belongs to AI Observability").
- Hard failures by class: client errors, server errors, timeouts, 429s, provider errors. Soft failures: refusals, validation retries, fallbacks, empty retrieval (B3), step-limit stops, escalations, thumbs-down.
- Success as a computed outcome per request, per feature; agent runs by stop reason.
- Rates by slice (route, model, tenant, prompt version); compare before and after a deploy.
- User feedback is sparse and skewed (most people never click), so treat it as a signal, not as the rate.
- **Online evaluation:** a judge on a sample (for example 2%), with the privacy rules of B2 and a judge-cost budget.
- SLOs, error budgets and **burn rate** (how fast the budget is being used): page on a fast burn, open a ticket on a slow one (`FACTS.slo` for the source).
- Alert hygiene: every alert links to a dashboard and a runbook; too many alerts get ignored. Spikes in guardrail blocks from one user (repeated jailbreak attempts, AI Evaluation & Security B4) deserve an alert too.
- Code (Python, ≤ 15 lines): computing a request's outcome from its span and log fields, and the success rate per prompt version.

**Animation (`OutcomeFunnel`):**
- 1,000 requests flow down a funnel. They drop out with an icon and a label at each level: error, timeout, "200 but refused", fallback, validation retry, thumbs-down. What reaches the bottom is "success".
- Below, the day's success rate and judged-quality line. From 15:00 the reranker falls back silently: the error rate stays flat, but judged quality on the 2% sample dips, and the quality alert fires.
- An error-budget bar drains faster during the incident.
- Computed by `outcomes.ts` and `alerts.ts`.

**Game: Alert Desk (`alert-desk`):**
- **Round 1, success or not:** 6 requests with their outcome fields. Pick success, hard failure or soft failure; computed by `outcomes.ts`'s rule for the request's feature.
- **Round 2, tune the alerts:** choose alert rules (error rate over a threshold for 5 minutes; SLO burn rate; a drop in judged quality on the sample; thumbs-down rate) and thresholds. `alerts.ts` replays the traffic day with 4 labelled incidents (Provider A slowing into timeouts, the silent reranker fallback, a prompt change that raises refusals, the German questions answered from the archived policy) plus normal noise. Three targets: all 4 caught; at most 2 false pages; median time to detect within 15 minutes. 1 point per target.
- Score: 6 + 3. max = 9. Tests prove a rule set meets all three, that error-rate rules alone miss the silent fallback and the refusals, and that the most sensitive thresholds fail the false-page target.

**Checks:**
- MCQ: a reply returns 200 but is a refusal. Is it a success? (no: a soft failure; define success per feature)
- True/false: "If the error rate is zero, the AI is working." (false: quiet failures return 200)
- MCQ: how do you watch answer quality in production without judging every request? (judge a sample of live traffic)

**Key terms:** success rate, soft failure, SLO, error budget, online evaluation.

## I8. OpenTelemetry: `ai-observability/intermediate/opentelemetry`
**Roadmap bite:** "An open standard (and SDKs) for emitting traces, metrics and logs from any service, then sending them to the platform of your choice."

**Explain:** So far the spans, metrics and logs simply appeared. In a real system every service has to produce them, in a format your tools can read, and there are many tools. **OpenTelemetry** (OTel) is the open standard for that. It has an **API** to create spans, metrics and logs in your code; an **SDK** per language that batches, samples and exports them; a wire protocol, **OTLP**, that most observability platforms accept; and the **Collector**, a separate service that receives telemetry, processes it (batches it, redacts it, samples it, adds attributes) and exports it to one or more backends. Instrument once with OpenTelemetry, and changing or adding a platform is a configuration change, not a code change (A12). Many libraries come with instrumentation already, including provider SDKs and agent frameworks, so a few lines turn tracing on. At scale you can't keep every trace, so you **sample**. Deciding when a request starts (**head sampling**) is cheap but blind: it can't know the request will fail. Deciding after the trace is complete (**tail sampling**, in the Collector) can keep every error and every slow trace, plus a few percent of the rest.

**Analogy:** the shipping container. One standard box fits every ship, train and truck, so you can change carriers without repacking.

**Cover:**
- Mentor line: "Instrument with OpenTelemetry, then pick a platform: LangSmith, Langfuse, Arize Phoenix or your cloud."
- The parts: API, SDK (tracer provider, span processors, exporters), **resource attributes** (`service.name`, version, environment), OTLP, the Collector (receivers, processors, exporters; a pipeline per signal). The stability of each signal in Python comes from `FACTS.otel`.
- Automatic instrumentation vs manual spans; instrumentation libraries for LLM SDKs and frameworks (`FACTS.otelGenaiInstrumentation`, examples only).
- Propagation: OpenTelemetry uses W3C Trace Context (`traceparent`, B1) by default; span links for background jobs.
- Sampling: a trace-ID ratio sampler (every service makes the same decision for the same trace), parent-based sampling, tail sampling in the Collector; what each loses.
- The Collector as the place to redact and drop attributes for every service at once (AI Evaluation & Security I9), so one service's mistake doesn't reach the backend.
- **Cardinality:** every distinct combination of metric attributes is its own series; user IDs and request IDs belong on traces, never on metrics.
- Telemetry must never break or slow a request: batch and export in the background, with a bounded queue and a count of what was dropped.
- Code (Python, ≤ 15 lines): a tracer provider with a resource, a batch span processor and an OTLP exporter whose endpoint comes from an environment variable (names from `FACTS.otel`).

**Animation (`CollectorPipeline`):**
- Three services (web, api, agent-worker), each with an SDK badge, emit spans, metric points and log records as small shapes over OTLP into a Collector box with three stages: receive → process → export.
- In "process": a redaction step strikes `user.email` out of an attribute list; tail sampling stamps errors and slow traces "kept" and keeps 1 in 20 of the rest; a counter shows stored vs dropped.
- "Export" fans out to two generic backend slots.
- Computed by `otel.ts` over the traffic day.

**Game: Collector Config (`collector-config`):**
- **Round 1, app or Collector:** sort 8 jobs (`BinSorter`). In the app: a span around a tool call; setting `service.name`; passing `traceparent` to the worker; an `acme.prompt_version` attribute. In the Collector: redacting emails from every service's telemetry; tail sampling that keeps errors; sending to two backends; dropping health-check spans.
- **Round 2, the sampling budget:** set the head-sampling ratio and the tail policies (keep errors; keep traces slower than a threshold; keep a share of the rest; keep everything for one tenant under investigation). `otel.ts` replays the traffic day with an Illustrative cost per stored span. Three targets: every error and slow trace from the incidents kept; stored spans within the budget; at least one normal trace per route per hour kept for comparison. 1 point per target.
- Score: 8 + 3. max = 11. Tests prove a configuration meets all three, that 10% head sampling loses incident traces, and that keeping everything breaks the budget.

**Checks:**
- MCQ: what can the Collector change without touching application code? (where telemetry goes, what is redacted, what is sampled)
- True/false: "Head sampling at 10% keeps every error trace." (false: it decides before the request fails)
- MCQ: why not put the user ID on a metric? (each user becomes a separate series: cardinality explodes; keep it on traces)

**Key terms:** OpenTelemetry, OTLP, Collector, sampling, cardinality.

## Intermediate review (`ai-observability/intermediate`)
10 mixed questions covering I5–I8. Include one percentile item, one "why did it cost more" breakdown, one soft-failure item, one sampling item, and one `match` question (symptoms to the signal that shows them: users wait before anything appears → TTFT histogram; bill doubles with flat traffic → cost per request by prompt version; answers get worse with no errors → judged quality on sampled traffic; an error trace is missing from the backend → head sampling).

---

# Advanced: "Can you replay it, prove who did it, and see it anywhere?"

## A9. GenAI semantic conventions: `ai-observability/advanced/genai-semantic-conventions`
**Roadmap bite:** "OpenTelemetry's shared names for AI data, such as the model, token counts and tool names, so every platform understands your traces."

**Explain:** OpenTelemetry gives you spans and attributes, but not what to call them. If one service writes `llm.model`, another `model_name` and a third `ai.model.id`, no dashboard can add up tokens by model, and every platform needs its own mapping. **Semantic conventions** are OpenTelemetry's agreed names, and the **GenAI conventions** cover AI work: an operation name (a chat call, an embeddings call, a tool execution, an agent invocation), the provider, the requested and the responding model, input and output token counts, finish reasons, tool names and call IDs, agent names, conversation IDs, opt-in attributes for the messages themselves, and standard metrics for token usage and call duration. Use them, and any platform that reads them shows your model calls, token costs and agent runs without extra work; instrumentation libraries emit them for you. Two cautions. The GenAI conventions are still marked as in development, so names have changed before and may change again: pin the version you follow and read the changelog when you upgrade. And some platforms also use AI conventions of their own, with mappings between them (`FACTS.genaiSemconv`). Your own business attributes (prompt version, tenant, feature) go in your own namespace, such as `acme.*`, never under the standard prefix.

**Cover:**
- Refreshers in one line: I8 (spans and attributes), B2 (what an LLM span records).
- Span names and operation names (for example "operation, then model" for a chat call), from `FACTS.genaiSemconv` with its version and status.
- The core attributes and their requirement levels (required, conditionally required, recommended, opt-in).
- Message content is opt-in because it holds personal data (B2); how the current version records content, and the setting that turns capture on in the Python instrumentation, come from `FACTS.genaiSemconv`.
- The standard metrics for token usage and operation duration (I5–I6 used the same measures).
- Retrieval: check whether the version you pin covers retrieval spans; if not, keep B3's attributes in your own namespace or follow another convention (`FACTS.genaiSemconv`).
- Your own namespace for business attributes; never invent names under the standard prefix.
- Migrations: when a name changes, emit both for a while, or rename in the Collector (I8).
- Code (Python, ≤ 15 lines): a manual LLM span with the conventional attribute names (read from `FACTS.genaiSemconv` when the lesson is written) and one `acme.prompt_version`.

**Animation (`SharedNames`):**
- Three services send spans with their own ad-hoc names. A generic platform dashboard shows "unknown model" and "0 tokens" (struck-through tiles labelled "can't read these names").
- A rename step (a Collector transform) maps them to the conventional names; the dashboard fills in: tokens by model, calls per tool, runs per agent.
- A badge reads "conventions: in development"; one renamed attribute from `FACTS.genaiSemconv` flips from its old name to its new one.
- Validation and the backend view from `semconv.ts`.

**Game: Attribute Fixer (`attribute-fixer`):**
- **Round 1, rename it:** 8 ad-hoc attributes (a model name, prompt tokens, completion tokens, a tool name, a stop reason, a vendor, an agent name, a prompt version). For each, pick the conventional name from 3, or "own namespace" for the prompt version. Checked by `semconv.ts` against `FACTS.genaiSemconv`.
- **Round 2, validate the spans:** 3 spans (an LLM call, a tool call, an agent run) with 4 problems between them. Tap each problem `semconv.ts` finds: a missing required attribute; token counts stored as text; message content captured without the opt-in; an invented name under the standard prefix.
- Score: 8 + 4. max = 12.

**Checks:**
- MCQ: why use shared attribute names? (any platform can read and add them up without a custom mapping)
- True/false: "Put the tenant and the prompt version under the GenAI prefix." (false: use your own namespace)
- MCQ: the GenAI conventions are marked as in development. What should you do? (pin a version and check the changes when you upgrade)

**Key terms:** semantic conventions, GenAI conventions, requirement level, namespace, opt-in content.

## A10. Tool logs: `ai-observability/advanced/tool-logs`
**Roadmap bite:** "A record of every tool an agent called, with its arguments and result, so you can replay or debug its actions."

**Explain:** Traces are sampled (I8) and kept for days. Some records have to be complete and kept longer. A **tool log** records every tool call an agent makes, with no sampling: when, which run and trace, which agent, on whose behalf (the **acting user**, AI Evaluation & Security I10), which tool, the arguments, the result or error, how long it took, the idempotency key, and the approval it relied on, if any (AI Agents I11). Blocked calls are logged too: a `send_email` stopped by the recipient allowlist is exactly what you want to find later. With a tool log you can answer questions traces can't: "every refund over $100 last week, and who approved it", "every attempt to email an address outside the conversation", "did any agent ever call a delete tool?". And you can **replay** a run: feed the recorded results back to the agent so it runs offline exactly as it did in production, change one thing (the prompt, the model, a check), and see whether the bad step goes away, without touching real orders or emailing real customers. Redact arguments and results like any other log, and keep the tool log apart from the audit log (A11): one is for debugging, the other is evidence.

**Cover:**
- Mentor line: "Keep logs of errors, requests and tool calls."
- Refreshers in one line: AI Agents B1–B2 (tools), I10 (idempotency keys), I11 (approval); AI Evaluation & Security A13–A15 (tool-call accuracy, tool abuse).
- The fields; one record per call, including blocked and failed calls.
- Tool spans vs tool logs: sampled and short-lived vs complete and kept longer; both carry the trace ID.
- Queries: by tool, arguments, acting user, outcome, rate; patterns of abuse (many refunds, unknown recipients, a burst of calls).
- **Replay:** every tool stubbed by its recorded result; a deterministic re-run; a diff against the recorded run; a replayed run as the fixture of a regression case (AI Evaluation & Security A17).
- What breaks replay: missing records, unrecorded randomness, results that depend on the time. Record what a replay will need.
- Large results stored by reference.
- Code (Python, ≤ 15 lines): a tool wrapper that writes one record per call, blocked or not, and a replay stub that returns the recorded result for the same call.

**Animation (`ToolLedger`):**
- The ops agent runs; each tool call stamps a row into a ledger (time, run, acting user, tool, arguments, outcome icon). A blocked `send_email` row carries a lock icon and "blocked: recipient not allowed".
- "Replay": the arrows reverse, the tools turn into stubs (labelled "recorded result"), and the run reproduces the wrong-order refund.
- A check is added; the replay runs again and the bad step is gone (diff marker "fixed").
- Runs through `lib/agents/runtime.ts` in replay mode via `toolLog.ts`.

**Game: Replay Desk (`replay-desk`):**
- **Round 1, ask the log:** 5 investigations over a week of tool logs. Build each query from field chips; `toolLog.ts` runs it. Investigations: refunds over $100 with no approval reference (finds 1); `send_email` attempts to recipients outside the conversation (finds 2 blocked attempts); runs that called the same tool more than 5 times (finds the `t-bikes` loop); which acting user's request led to the disputed refund; whether any delete tool was ever called (none: an empty result is the answer).
- **Round 2, replay and fix:** the 17:20 run refunded A-10243 instead of A-10234. Three steps: replay it (does the bug reproduce? yes); pick the change from 4 that `toolLog.ts` shows fixing this run and 5 similar recorded runs without breaking any (a check in code that the refunded order ID came from an earlier `get_order` result; a stricter schema; a new prompt line; a different model); pick which replay becomes the regression case.
- Score: 5 + 3. max = 8.

**Checks:**
- MCQ: what does replaying a run with recorded tool results let you do? (reproduce it offline and test a fix without real side effects)
- True/false: "Tool logs can be sampled like traces." (false: you need every call)
- MCQ: the allowlist blocks a `send_email`. What should the tool log hold? (a record of the attempt, marked blocked, with the reason)

**Key terms:** tool log, acting user, blocked call, replay, recorded result.

## A11. Audit logs: `ai-observability/advanced/audit-logs`
**Roadmap bite:** "A tamper-evident record of who did what and when, including actions the AI took for them."

**Explain:** A customer disputes a refund. A tenant's admin asks who exported their data. An auditor asks how you control what the AI may do. Debug logs aren't evidence: they're sampled, editable, noisy and deleted after a couple of weeks. An **audit log** is a separate record of actions that matter for security and the business: **who** (the person, and the AI agent acting **on behalf of** them) did **what** (approved a refund, changed a role, exported data, changed the system prompt, lowered a guardrail threshold), to **what**, in which tenant, **when**, and with what result. It is **append-only** and **tamper-evident**: each entry includes a hash of the one before, so editing or deleting an old entry breaks the chain, and verification shows where. It is written to storage the application itself can't rewrite, readable by few people, and kept as long as your rules require. For AI, record the chain of responsibility: "`ops-agent` issued refund R-2291 on behalf of user `u-104`, approved by manager `u-101` at 17:02, under refund policy v3". Keep entries lean: the action and the IDs, not the conversation. And the model's written reasoning is not an audit record (AI Agents B4): the actions and approvals are.

**Cover:**
- Mentor line: "Audit logs show who did what."
- Refreshers in one line: AI Agents B4 (reasoning isn't an audit record), I11 (approvals); AI Application Engineering B5 (roles), A11 (tenants); AI Evaluation & Security I10 (the acting user), A15–A16.
- What to audit: sign-ins, role and permission changes, approvals and rejections, irreversible tool actions, exports and deletions, prompt, model and guardrail configuration changes, staff access to a tenant's data.
- Entry fields; kinds of actor (a person, an AI agent acting for a person, a service, staff); the "on behalf of" chain.
- Append-only and tamper-evident: the hash chain (each entry hashes its content together with the previous hash); verification finds the first broken entry; write-once storage, separate access, retention set by the rules that apply to you.
- Audit log vs debug log vs tool log: a table of purpose, completeness, retention, readers and whether it may change.
- Privacy: IDs rather than messages; tenants can be given a view of their own entries.
- Code (Python, ≤ 15 lines): appending an entry whose SHA-256 hash covers the previous hash, and a function that walks the chain and reports the first broken entry.

**Animation (`HashChain`):**
- Entries appear as linked blocks, each showing a short hash and the previous entry's hash.
- Someone edits entry 4 (a refund of $49 becomes $490): its hash changes, the link to entry 5 breaks (broken-chain icon and "tampered: entry 4").
- Entry 6 is deleted: verification reports a gap.
- An AI action entry expands into its chain: agent → user → approver → policy version.
- Hashes and verification from `audit.ts`.

**Game: Audit Trail (`audit-trail`):**
- **Round 1, where does it go:** sort 8 events into audit log, tool log, or neither (`BinSorter`): a manager approved a $149 refund (audit); the agent called `get_order` (tool log); an admin raised the injection classifier's threshold (audit); "cache miss" (neither: a debug log); a staff member opened `t-books`' data for support (audit); the agent called `check_stock` (tool log); system prompt v8 deployed (audit); the model's reasoning text (neither).
- **Round 2, the disputed refund:** a 12-entry audit log. `audit.ts` verifies it. Three questions: is the chain intact (no: tap the first broken entry, 7); who approved the refund (follow the chain to manager `u-101`); was the agent acting under the current policy (no: tap the entry where v2 was replaced, before the refund).
- Score: 8 + 3. max = 11.

**Checks:**
- MCQ: what makes an audit log tamper-evident? (each entry includes a hash of the previous one, so a change breaks the chain)
- True/false: "The model's reasoning text is a good audit record." (false: record the actions and approvals)
- MCQ: the agent refunds an order for a user. Whom should the audit entry name? (the agent, the user it acted for, and the approver)

**Key terms:** audit log, append-only, tamper-evident, hash chain, on behalf of.

## A12. From black box to full visibility: `ai-observability/advanced/full-visibility`
**Source:** the roadmap diagram "From black box to full visibility", `Traces | Metrics | Logs → OpenTelemetry → LangSmith | Langfuse | Arize Phoenix | Cloud`, and the mentor line "Instrument with OpenTelemetry, then pick a platform: LangSmith, Langfuse, Arize Phoenix or your cloud."

**Explain:** Put it together for Acme Assist. Three signals: traces (B1–B3), metrics (I5–I7) and logs (B4, A10, A11). One standard to produce and ship them: OpenTelemetry (I8) with the GenAI conventions (A9). And a **platform** to store, search, chart and alert on them. The roadmap names four: **LangSmith**, **Langfuse**, **Arize Phoenix**, and the observability services of the big clouds (**AWS, Azure, Google Cloud**). The first three are built around AI traces and add tools such as evaluations, datasets and prompt management; the cloud services suit teams already running there and put AI traces next to the rest of their infrastructure. Choose by your needs: where the data may live (a region, or self-hosting), whether it accepts OTLP and reads the conventions you emit, what you need beyond traces, how it charges, and what your team already runs. Because you instrumented with OpenTelemetry, you can send to two platforms during a trial and switch later by configuration. Then comes the payoff, the night shift: an alert fires (I7), a dashboard slice shows where (I5–I6), an exemplar opens a trace (B1), a span shows what broke (B2–B3), the logs, the tool log and its replay show why (B4, A10), the audit log shows who (A11), and the fix ships with a new regression case (AI Evaluation & Security A17). That is what "full visibility" means.

**Cover:**
- The diagram's three stages and the lessons that built each piece (with links).
- The four named platforms, one line each from `FACTS.observabilityPlatforms` (verified): who makes it, open source or not, hosted or self-hosted, how it ingests OpenTelemetry and which conventions it reads, and what it offers beyond traces. No ranking; features change quickly.
- Choosing: data residency (`t-gear`'s data must stay in the EU, AI Application Engineering A11), OTLP and convention support, evaluations and prompt management, alerting, pricing, the existing cloud.
- A platform's own SDK vs OpenTelemetry: convenience vs portability; sending to two backends from the Collector.
- The investigation loop, from alert to regression case.
- An observability launch checklist: request IDs everywhere; LLM, tool and retrieval spans with conventional names; a content-capture policy and redaction; tail sampling that keeps errors and slow traces; latency, cost and success dashboards per tenant and feature; alerts with runbooks; a complete tool log; a tamper-evident audit log; retention set per signal.
- The path is complete: one line on what the learner can now build, and a link to Pathfinder for the other paths.

**Animation (`FullVisibility`):**
- The roadmap's diagram, drawn: Acme Assist starts as a closed black box. As it is instrumented, three streams (traces, metrics, logs) come out of it into an OpenTelemetry Collector, which fans out to four platform slots labelled with the roadmap's names in plain text (no logos).
- The box turns transparent, showing its parts (API, retrieval, agent, gateway) lit as their spans arrive.
- The investigation loop plays as linked panels: alert → slice → exemplar trace → span → tool-log replay → audit entry → regression case.
- Data from `incident.ts` over the traffic day.

**Game: Night Shift (`night-shift`):**
- **Stage picks:** for 6 stages, pick the best of 3 options. Each wrong option is a mistake from an earlier lesson:
  - tracing: LLM, tool and retrieval spans with conventional names (right); only the HTTP request span; full prompts on every span;
  - content: redacted by default, full content only for sampled, approved debugging (right); everything in full; nothing at all, not even token counts;
  - sampling: tail sampling that keeps errors, slow traces and a share of the rest (right); 1% head sampling; keep everything;
  - metrics: p95 TTFT, cost per tenant and feature, and success rates including soft failures (right); average latency and the monthly bill; metrics labelled by user ID;
  - logs: structured and redacted with request IDs, a complete tool log and a hash-chained audit log (right); free-text logs; tool calls only in sampled traces;
  - export: OpenTelemetry through a Collector, with `t-gear`'s telemetry kept in the EU (right); one platform's SDK hard-coded in every service, all data in one non-EU region; files on each server, no export.
- **Run:** the night runs through `incident.ts` with 6 incidents: Provider A slows down; a prompt change doubles cost; the reranker falls back silently; the agent refunds the wrong order; a refund is disputed; a customer pastes a card number into the chat. Each outcome (detected and diagnosed, missed, can't be diagnosed, personal data stored, telemetry over budget, data outside the EU) follows from the picks, with an explanation naming the stage responsible.
- Score: 1 per best stage pick + 1 per incident handled. max = 12. Tests prove the best picks handle every incident and that each wrong pick breaks at least one.

**Checks:**
- Order: an alert fires → a dashboard slice → an exemplar trace → the failing span → the logs and the tool log → the fix → a regression case.
- MCQ: why instrument with OpenTelemetry rather than only one platform's SDK? (you can switch or add platforms by configuration)
- MCQ: `t-gear`'s data must stay in the EU. What do you check first about a platform? (where it stores data: the region, or self-hosting)

**Key terms:** observability, telemetry, observability platform, investigation loop, data residency.

## Advanced review (`ai-observability/advanced`)
10 mixed questions covering A9–A12, with 2 scenarios that pull from all three levels (for example: a new "bulk refund" agent that needs tool and retrieval spans with conventional names, a cost alert per tenant, a complete tool log, audit entries with the approver, and a tail-sampling rule that keeps its errors). Tag those 2 questions with the `full-visibility` slug so they appear in the review breakdown (see the Phase 3 note on cross-level questions).

---

## `data/facts.ts` additions (verify against current official docs in the phase that first needs each value, with `asOf`)
- **`otel`:** the parts (API, SDK, OTLP, Collector) with docs URLs; the stability of traces, metrics and logs in the Python SDK; the Python package names for the API, the SDK and the OTLP exporter; the standard environment variables the lessons use (service name, exporter endpoint, sampler); the default propagators (W3C Trace Context); the Collector processors the lessons name (batch, attributes, filter, tail sampling, and which distribution includes tail sampling). Phase 21 (API and package names for B1's code), completed in Phase 22.
- **`genaiSemconv`:** the version the lessons pin and its status; operation names and span naming; the attribute names, types and requirement levels the lessons use (operation, provider, request and response model, input and output tokens, finish reasons, tool name and call ID, agent name, conversation ID); how message content is recorded and the setting that enables capture in the Python instrumentation; the metric names for token usage and duration; recent renames; whether retrieval is covered; other AI conventions that platforms use (for example OpenInference) and whether mappings exist; docs URLs. Phase 21 (B2's names), completed in Phase 23.
- **`otelGenaiInstrumentation`:** examples of instrumentation libraries for LLM provider SDKs and agent frameworks, with docs URLs. Examples only. Phase 21.
- **`observabilityPlatforms`:** for LangSmith, Langfuse and Arize Phoenix: maker, open source or not, hosted and self-hosted options, OTLP ingestion and the conventions read, features beyond traces (evaluations, datasets, prompt management, dashboards, alerts), docs URLs. For cloud observability: per cloud (AWS, Azure, Google Cloud), the service names for traces, metrics and logs and their OTLP support, with docs URLs. Phase 21 (names only, for B1's map), completed in Phase 23.
- **`slo`:** definitions of SLO, error budget and burn rate, and the source the lessons cite (for example Google's SRE books), with URLs. Phase 22.
- Reuse `FACTS.examplePrice`, `FACTS.modelTiers`, `FACTS.providers` (usage fields), `FACTS.promptCaching`, `FACTS.reasoning`, `FACTS.frameworks`, `FACTS.gateways`, `FACTS.dataRetention`, `FACTS.evalTools` and `FACTS.llmJudge`; don't duplicate them. If `FACTS.providers` lacks the cached and reasoning token fields I6 needs, extend it there rather than adding a new entry.
