# Phase 22: AI Observability, Intermediate level

**Goal:** all **4 Intermediate lessons** (latency, token usage & cost, success & failure rates, OpenTelemetry), each with its explanation, animation and game, plus the Intermediate review. Also the engine pieces they need: **metrics** with real percentiles and histograms, **spend** attribution, request **outcomes** with online evaluation and SLOs, **alerts** scored against labelled incidents, and an in-memory **OpenTelemetry pipeline** with a Collector and tail sampling.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 21 handoff notes (the traffic day, stubbed incidents, the `lib/obs/` API, generation time) and the Phase 2 checklists.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "The running example" (the incident table), "The observability engine", "General game rules", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 21 lesson with its animation and game, to match structure and tone.
- The engines this level calls rather than copies: `lib/appeng/cost.ts` (prices and the cost formula), `lib/appeng/sim.ts` (how Phase 16 reported p50 and p95), `lib/evalsec/judge.ts` (stored verdicts for online evaluation).
- `components/games/budget-cutter/` (AI Application Engineering A14) and `components/games/gateway-config/` (`BinSorter` round plus a tuning round with targets, the model for Collector Config).
- Plan the session so the engine modules are done and tested before the games.

## Scope
**In scope:** the incidents Phase 21 stubbed (cost, quality, the `t-bikes` loop); `lib/obs/metrics.ts`, `spend.ts`, `outcomes.ts`, `alerts.ts` and `otel.ts`; the rest of `FACTS.otel`, and `FACTS.slo`; Intermediate content, animations, games and review.

**Out of scope:** Advanced content; the conventions, tool-log, audit and incident modules; engine changes beyond small logged fixes; changes to the earlier topics' engines other than small, tested additions they need (log each one).

## Tasks
1. **Facts first:** complete `FACTS.otel` (signal stability in Python, environment variables, default propagators, the Collector processors the lessons name and where tail sampling lives) and add `FACTS.slo`, checked against official sources, with `asOf` and URLs. Check whether `FACTS.providers` has the cached and reasoning token fields I6 needs, and extend it there if not. Record anything unconfirmed in Known issues.
2. **Material** (`data/topics/ai-observability/`):
   - `traffic.ts`: fill in the stubbed incidents (prompt v8's longer replies at 13:00, the `t-bikes` loop at 14:30, the silent reranker fallback from 15:00) and the judged sample's stored verdicts.
   - `incidents.ts`: the labelled incidents for Spend Watch (two weeks, 3 cost incidents) and Alert Desk (the traffic day's 4 incidents), with the slice and time window each covers; the provider usage report for reconciliation.
   - The P95 Hunter panels and the Spend Watch spikes, as references into the generated data, not copied numbers.
3. **Engine** (`lib/obs/`, pure, tested):
   - `metrics.ts`: exact percentiles, explicit-bucket histograms, percentile estimates, merging, rates, group by, cardinality, exemplars. Tests that the nearest-rank percentile matches hand-worked examples, that the average of per-server p95s differs from the merged p95 on the game's data, that p95 TTFT crosses the target during Provider A's slowdown, and that each P95 Hunter slice is the one with the highest p95.
   - `spend.ts`: cost per span, request, task, tenant, feature, model and prompt version; baselines and ratios; reconciliation. Tests that each Spend Watch spike's cause follows from its breakdown and that the reconciliation finds the untracked calls.
   - `outcomes.ts`: success rules per feature, failure classes, stop reasons, the judged sample, SLOs, error budgets and burn rate. Tests that each Alert Desk round 1 request gets its expected class.
   - `alerts.ts`: rule evaluation over series, matching to incidents, caught, missed, false pages, time to detect. Tests that a Spend Watch rule set meets all three targets and the monthly total alone doesn't; that an Alert Desk rule set meets all three, that error-rate rules alone miss the silent fallback and the refusals, and that the most sensitive thresholds fail the false-page target.
   - `otel.ts`: resource, tracer, processors, samplers, OTLP-shaped export, the Collector with redaction, filter and tail sampling, dropped counts, stored-span cost. Tests that the ratio sampler gives the same decision for the same trace ID in every service, that parent-based sampling keeps traces whole, that 10% head sampling loses incident traces, that keeping everything breaks the budget, and that a Collector Config setting meets all three targets.
4. **Content:** 4 MDX lessons in `content/ai-observability/intermediate/`: `05-latency`, `06-token-usage-cost`, `07-success-failure-rates`, `08-opentelemetry`. Package, environment-variable and SLO terms come from `data/facts.ts`. Refreshers link in one line to LLM Fundamentals I6 and I11, AI Application Engineering B2, B3, A13 and A14, and AI Evaluation & Security B2, A12 and A17.
5. **Animations:** `TailLatency`, `TokenMeter`, `OutcomeFunnel`, `CollectorPipeline`. Percentile lines, anomaly markers, funnel levels and "kept"/"dropped" stamps carry labels; an alert firing has an icon and text, not only a color. Charts have a text summary for screen readers.
6. **Games**
   - `p95-hunter`: panels and per-slice p95 computed by `metrics.ts`.
   - `spend-watch`: causes computed by `spend.ts`; alert targets by `alerts.ts`.
   - `alert-desk`: classes computed by `outcomes.ts`; targets by `alerts.ts`.
   - `collector-config`: round 1 uses `BinSorter`; round 2 targets computed by `otel.ts`.
   - Tuning rounds give the same result for the same choice every time.
7. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
8. **Review:** `data/topics/ai-observability/reviews/intermediate.ts`, 10 questions as the curriculum describes, including one `match` question.

## Acceptance criteria
- All 4 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every percentile, cost, outcome, alert result and sampling decision a learner sees is computed, and tests prove the authored expectations match.
- Facts carry an `asOf` date and a URL. Simulated parts (traffic, prices, judged verdicts) are labelled.
- Charts and group-by tables are readable at 360px with no page-level horizontal scroll; every tap target is at least 44px; every chart has a text alternative.
- The traffic day still generates within the budget with the new incidents.
- The Intermediate review works and saves its best score.
- Regression: one Phase 21 lesson; AI Application Engineering's Budget Cutter and Gateway Config, and AI Evaluation & Security's Judge the Judge still play and score as before. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the metrics, spend, outcomes, alerts and OpenTelemetry APIs, and what Phase 23's `semconv.ts`, `toolLog.ts`, `audit.ts` and `incident.ts` can reuse (the Collector's transform step for renaming, the sampling decisions for "was the data kept?", the alert results for "was it detected?"),
- any change made to an earlier topic's engine, with its decisions-log entry,
- the facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
