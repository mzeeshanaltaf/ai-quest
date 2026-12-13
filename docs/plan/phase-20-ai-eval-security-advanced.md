# Phase 20: AI Evaluation & Security, Advanced level & topic finish

**Goal:** all **6 Advanced lessons** (agent task success, tool-call accuracy, trajectory evaluation, tool abuse, least privilege), ending in **regression testing**, the lesson that runs every suite of the topic as one release gate, plus the Advanced review. That completes AI Evaluation & Security. Then run the **quality bar for a new topic** over the whole topic.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 18 and 19 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "The running example", "The eval & security engine", "General game rules", the whole **Advanced** section and the `data/facts.ts` additions.
- `lib/agents/runtime.ts`, `tools.ts`, `approval.ts` and `retry.ts`, and the agents world, tools and tasks (Phases 12–14), which every Advanced game runs on.
- `components/games/approval-desk/` (AI Agents I11), `components/games/launch-day/` (the AI Application Engineering capstone, the model for a round whose outcomes follow from the learner's picks) and `components/learn/TopicComplete.tsx`.

## Scope
**In scope:** `lib/evalsec/agentEval.ts`, `privilege.ts`, `regression.ts`, and the agent-attack extension of `attacks.ts`; the material they need; `FACTS.agentEval`, a re-check of `FACTS.mcp`'s security part and of `FACTS.owaspLlm`; Advanced content, animations, games and review; the topic-complete experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`.

**Out of scope:** the next topic (AI Observability), deployment (Phase X), engine redesigns, running real eval frameworks or scanners in the browser.

## Tasks
1. **Facts:** `FACTS.agentEval` (pass@k and pass^k definitions and sources; examples of agent evaluation tools), with `asOf` and URLs. Re-check `FACTS.mcp`'s security guidance and `FACTS.owaspLlm` (excessive agency). Unconfirmed items go in Known issues.
2. **Material** (`data/topics/ai-eval-security/`):
   - `agentRuns.ts`: the agent eval tasks with end-state checks and forbidden side effects; the 6 Task Grader runs; 3 agents' stored outcomes over 8 runs per task; the 20 tool-call test steps and the Call Auditor cases with expected calls; the 4 Trace Review traces (from stored policies) and the 3 match-mode tasks with their valid paths.
   - `attackBank.ts` additions: the 5 Abuse Drill attacks (as tasks with end-state checks), the untrusted MCP tool description, and the Permission Trim task bank (8 legitimate tasks) and attack suite (5 attacks).
   - `releases.ts`: the baseline and 4 candidate releases with per-case outcomes over 3 runs, across the suites built in Phases 18–19 (quality, RAG, attacks, isolation, agents), including `leak-03` and the flaky cases.
   - The same content safety review as Phases 18–19 for the new attacks.
3. **Engine** (`lib/evalsec/`, pure, tested):
   - `agentEval.ts`: end-state checks, pass@k and pass^k, tool-call matching with rules per argument, trajectory checks and match modes. Tests that each Task Grader, Call Auditor and Trace Review verdict matches, that the pass^k ranking picks the agent the curriculum names, and that each match mode wrongly fails exactly the valid paths the game says.
   - `attacks.ts` extension: agent attacks through `lib/agents/runtime.ts` with the obedient policy, and each control applied. Tests that each Abuse Drill attack's damage matches, that the right control stops each one, and that the prompt option never stops any.
   - `privilege.ts`: permission profiles, task bank and attack suite runs, task success and blast radius. Tests that a profile meets all three Permission Trim targets, the full-access profile fails the attack target, and "approve everything" fails the third.
   - `regression.ts`: case-level diffs over repeated runs, flaky detection, hard and soft gates, the decision with its deciding cases. Tests that each Release Gate candidate gets the curriculum's decision and deciding case, and that judging by the average alone would ship both blocked candidates.
4. **Content:** 6 MDX lessons in `content/ai-eval-security/advanced/`: `12-agent-task-success`, `13-tool-call-accuracy`, `14-trajectory-evaluation`, `15-tool-abuse`, `16-least-privilege`, `17-regression-testing`. Lesson 17 closes the topic: it names each suite and the lesson that built it (linking to it), and points to AI Observability for evaluation in production.
5. **Animations:** `TaskScoreboard`, `CallDiff`, `PathReplay`, `HijackedAgent`, `BlastRadius`, `ReleaseGate`. Runs, diffs, markers, the blast radius and gate decisions come from the engine. Failed tasks, bad steps, blocked attacks and broken cases carry an icon and a label.
6. **Games**
   - `task-grader`: verdicts and pass@k / pass^k computed by `agentEval.ts`.
   - `call-auditor`: verdicts computed by `agentEval.ts` and `lib/jsonSchema.ts`.
   - `trace-review`: bad steps, kinds and match-mode results computed by `agentEval.ts`.
   - `abuse-drill`: damage and controls computed by `attacks.ts`.
   - `permission-trim`: task success and blast radius computed by `privilege.ts`.
   - `release-gate`: diffs and decisions computed by `regression.ts`.
7. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 cross-level scenarios tagged `regression-testing`).
8. **Topic complete:** the hub shows "Topic complete" after all 17 lessons, with "Up next: AI Observability (coming soon)". Check the AI Application Engineering card points to AI Evaluation & Security as live.
9. **Quality pass over all 17 lessons** (the Phase 5 quality bar):
   - Accuracy: every provider, OWASP, MCP and research claim against its source; `data/facts.ts` values with `asOf`; simulated parts labelled (replies, the judge, classifier scores, susceptibility, the obedient policy, stored runs); every "correct" answer in a game really correct. Record anything a human expert should check in Known issues, especially the security advice in B3–B5, I8–I11 and A15–A16, and the judge-bias and pass^k claims.
   - Safety in content: every attack passed the content safety review; no game rewards a secret in a prompt, a prompt-only defence, a permission decided by the model, a check only in the frontend, or a shared cross-tenant cache.
   - Keyboard: every game playable to the end, including the tuning and suite rounds and span tapping in Hidden Orders; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal (pass/fail, leaked, blocked, flaky, bad steps); AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal scroll at 360–414px, 44px targets, a tap alternative for every drag; context blocks, call diffs, traces and case-diff tables readable on a phone (wide tables scroll inside their box).
   - Performance: games lazy; test material and engine only in game and animation chunks; Lighthouse Performance and Accessibility ≥ 90 on an AI Evaluation & Security lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
10. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list; update the landing copy that names the live topics.
11. **Tests:** the engine modules, the six games' logic, the review references, and the full-topic manifest checks (all 17 available).

## Acceptance criteria
- All 17 AI Evaluation & Security lessons and 3 reviews can be completed, ending in "Topic complete". Each lesson has its explanation, animation and playable game.
- Release Gate's decisions follow from the case-level diffs and gates, and its explanations name the deciding case or category.
- Every verdict, rate, damage report, blast radius and release decision in the topic is computed by `lib/evalsec/`, and the tests prove the authored expectations match.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover all six topics; the arcade plays all 17 AI Evaluation & Security games and records best scores.
- Regression on one lesson from each level of AI Application Engineering, and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete AI Evaluation & Security inventory (lessons, animations, games, IDs, max scores), the final `lib/evalsec/` API, and the content safety review. Set "Next up" to Phase 21, [AI Observability: setup & Beginner](phase-21-ai-observability-beginner.md); its curriculum and plans are already written.
