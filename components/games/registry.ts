"use client";

/** Each game's intro and code, loaded on demand. Lessons use it now; the arcade reuses it later. */
import dynamic from "next/dynamic";
import { createElement, type ComponentType } from "react";
// A game whose logic imports `lib/` or `data/` keeps its maximum in `max.ts`: this file loads with every lesson.
import { MISSION_COUNT } from "./api-playground/config";
import { MAX_SCORE as ATTENTION_MAX } from "./attention-beams/logic";
import { MAX_SCORE as BRIEF_MAX } from "./brief-the-bot/max";
import { MAX_SCORE as EXAMPLE_MAX } from "./example-picker/max";
import { MAX_SCORE as ROLE_MAX } from "./system-or-user/max";
import { MAX_SCORE as TEMPLATE_MAX } from "./template-doctor/max";
import { MAX_SCORE as DIET_MAX } from "./prompt-diet/max";
import { MAX_SCORE as SHIP_MAX } from "./ship-or-rollback/logic";
import { MAX_SCORE as OWNER_MAX } from "./prompt-or-code/max";
import { MAX_SCORE as SUPPORT_MAX } from "./support-builder/max";
import { MAX_SCORE as GUARD_MAX } from "./guard-the-pipeline/max";
import { MAX_SCORE as PARSE_MAX } from "./parse-or-fail/max";
import { MAX_SCORE as SMITH_MAX } from "./schema-smith/max";
import { MAX_SCORE as STATION_MAX } from "./validation-station/max";
import { MAX_SCORE as HOSTING_MAX } from "./host-or-hosted/logic";
import { MAX_SCORE as MODALITY_MAX } from "./modality-match/logic";
import { MAX_SCORE as MATCHMAKER_MAX } from "./model-matchmaker/logic";
import { MAX_SCORE as CONTEXT_MAX } from "./context-packer/config";
import { MAX_SCORE as GALAXY_MAX } from "./embedding-galaxy/logic";
import { MAX_SCORE as FACT_MAX } from "./fact-or-fabrication/logic";
import type { GameDefinition, GameProps } from "./kit/types";
import { MAX_SCORE as LATENCY_MAX } from "./latency-race/max";
import { MAX_SCORE as LIMIT_MAX } from "./limit-or-not/logic";
import { MAX_SCORE as MERGE_MAX } from "./merge-master/config";
import { MAX_SCORE as ROULETTE_MAX } from "./next-token-roulette/logic";
// The RAG games keep their maximum in `max.ts`: their logic imports the corpus, which must stay lazy.
import { MAX_SCORE as CHOPPER_MAX } from "./chunk-chopper/max";
import { MAX_SCORE as DETECTIVE_MAX } from "./pipeline-detective/max";
import { MAX_SCORE as SPACE_MAX } from "./same-space/max";
import { MAX_SCORE as GROUNDED_MAX } from "./stay-grounded/max";
import { MAX_SCORE as TOPK_MAX } from "./top-k-tuner/max";
import { MAX_SCORE as CLEAN_MAX } from "./clean-the-extract/max";
import { MAX_SCORE as FILTER_MAX } from "./filter-first/max";
import { MAX_SCORE as TAG_MAX } from "./tag-the-chunk/max";
import { MAX_SCORE as HOPPER_MAX } from "./graph-hopper/max";
import { MAX_SCORE as KEEPER_MAX } from "./index-keeper/max";
import { MAX_SCORE as HYBRID_MAX } from "./hybrid-blender/max";
import { MAX_SCORE as RERANK_MAX } from "./rerank-race/max";
import { MAX_SCORE as CITE_MAX } from "./cite-check/max";
import { MAX_SCORE as LAB_MAX } from "./retrieval-lab/max";
import { MAX_SCORE as KNOWLEDGE_MAX } from "./knowledge-builder/max";
// The agent games do the same: their logic imports the Acme ops world.
import { MAX_SCORE as TALK_MAX } from "./tool-or-talk/max";
import { MAX_SCORE as CALL_MAX } from "./call-builder/max";
import { MAX_SCORE as LOOP_MAX } from "./loop-runner/max";
import { MAX_SCORE as MOVE_MAX } from "./next-move/max";
import { MAX_SCORE as STATE_MAX } from "./state-keeper/max";
import { MAX_SCORE as PLAN_MAX } from "./plan-it/max";
import { MAX_SCORE as REMEMBER_MAX } from "./remember-this/max";
import { MAX_SCORE as PATTERN_MAX } from "./pattern-picker/max";
import { MAX_SCORE as SWITCH_MAX } from "./switchboard/max";
import { MAX_SCORE as RETRY_MAX } from "./retry-tuner/max";
import { MAX_SCORE as APPROVAL_MAX } from "./approval-desk/max";
import { MAX_SCORE as GRAPH_MAX } from "./graph-wire/max";
import { MAX_SCORE as HANDOFF_MAX } from "./handoff-hub/max";
import { MAX_SCORE as MCP_MAX } from "./mcp-connect/max";
import { MAX_SCORE as PRIMITIVE_MAX } from "./primitive-sort/max";
import { MAX_SCORE as RESEARCH_MAX } from "./research-builder/max";
// And the product games: their logic imports Acme Assist.
import { MAX_SCORE as CONTRACT_MAX } from "./contract-check/max";
import { MAX_SCORE as STITCH_MAX } from "./stream-stitcher/max";
import { MAX_SCORE as FAIL_MAX } from "./fail-gracefully/max";
import { MAX_SCORE as BADGE_MAX } from "./badge-check/max";
import { MAX_SCORE as ACCESS_MAX } from "./who-can/max";
import { MAX_SCORE as CONCURRENCY_MAX } from "./concurrency-lab/max";
import { MAX_SCORE as JOB_BOARD_MAX } from "./job-board/max";
import { MAX_SCORE as CACHE_KEY_MAX } from "./cache-key/max";
import { MAX_SCORE as CLOSE_ENOUGH_MAX } from "./close-enough/max";
import { MAX_SCORE as LIMIT_SETTER_MAX } from "./limit-setter/max";
import { MAX_SCORE as TENANT_MAX } from "./tenant-guard/max";
import { MAX_SCORE as ROUTE_MAX } from "./route-planner/max";
import { MAX_SCORE as GATEWAY_MAX } from "./gateway-config/max";
import { MAX_SCORE as BUDGET_MAX } from "./budget-cutter/max";
import { MAX_SCORE as LAUNCH_MAX } from "./launch-day/max";
// The evaluation and security games do the same: their logic imports the test material and the engine.
import { MAX_SCORE as CASE_BUILDER_MAX } from "./case-builder/max";
import { MAX_SCORE as JUDGE_MAX } from "./judge-the-judge/max";
import { MAX_SCORE as INSPECTOR_MAX } from "./injection-inspector/max";
import { MAX_SCORE as JAILBREAK_MAX } from "./jailbreak-lab/max";
import { MAX_SCORE as TUNER_MAX } from "./guardrail-tuner/max";
import { MAX_SCORE as CLAIM_MAX } from "./claim-checker/max";
import { MAX_SCORE as DOCTOR_MAX } from "./rag-doctor/max";
import { MAX_SCORE as HIDDEN_MAX } from "./hidden-orders/max";
import { MAX_SCORE as LEAK_MAX } from "./leak-hunter/max";
import { MAX_SCORE as MATRIX_MAX } from "./access-matrix/max";
import { MAX_SCORE as ISOLATION_MAX } from "./isolation-suite/max";
import { MAX_SCORE as TASK_GRADER_MAX } from "./task-grader/max";
import { MAX_SCORE as AUDITOR_MAX } from "./call-auditor/max";
import { MAX_SCORE as TRACE_MAX } from "./trace-review/max";
import { MAX_SCORE as ABUSE_MAX } from "./abuse-drill/max";
import { MAX_SCORE as TRIM_MAX } from "./permission-trim/max";
import { MAX_SCORE as GATE_MAX } from "./release-gate/max";
// The observability games read the traffic day, which stays lazy too.
import { MAX_SCORE as DETECTIVE_TRACE_MAX } from "./trace-detective/max";
import { MAX_SCORE as SPAN_INSPECTOR_MAX } from "./span-inspector/max";
import { MAX_SCORE as TRAIL_MAX } from "./chunk-trail/max";
import { MAX_SCORE as SLEUTH_MAX } from "./log-sleuth/max";
import { MAX_SCORE as P95_MAX } from "./p95-hunter/max";
import { MAX_SCORE as SPEND_MAX } from "./spend-watch/max";
import { MAX_SCORE as ALERT_MAX } from "./alert-desk/max";
import { MAX_SCORE as COLLECTOR_MAX } from "./collector-config/max";
import { MAX_SCORE as FIXER_MAX } from "./attribute-fixer/max";
import { MAX_SCORE as REPLAY_MAX } from "./replay-desk/max";
import { MAX_SCORE as AUDIT_MAX } from "./audit-trail/max";
import { MAX_SCORE as NIGHT_MAX } from "./night-shift/max";
import { PHRASES } from "./token-ninja/config";
import { MAX_SCORE as DIAL_MAX } from "./turn-the-dial/config";

const loading = () => createElement("p", { className: "text-soft" }, "Loading the game…");

const lazy = (load: () => Promise<{ default: ComponentType<GameProps> }>) => dynamic(load, { ssr: false, loading });

const FreePlay = dynamic(() => import("@/components/landing/TokenChipper"), { ssr: false, loading });

export const GAMES: Record<string, GameDefinition> = {
  "next-token-roulette": {
    intro: "Think like a language model: pick the word it is most likely to write next.",
    howTo: [
      "1 point for the most likely word, ½ point for the second.",
      "The last round builds a whole sentence, one pick at a time.",
    ],
    max: ROULETTE_MAX,
    Component: lazy(() => import("./next-token-roulette/Game")),
  },
  "token-ninja": {
    intro: "Guess how many tokens each phrase costs, then check against a real tokenizer.",
    howTo: [
      "1 point for the exact count.",
      "½ point if you are within 1, or within 2 when the count is 10 or more.",
      "Afterwards, type anything you like and watch it split.",
    ],
    max: PHRASES.length,
    Component: lazy(() => import("./token-ninja/Game")),
    AfterPlay: FreePlay,
  },
  "merge-master": {
    intro: "Play the tokenizer's training step: merge pairs until a tiny corpus is cheap enough.",
    howTo: ["Pick a neighbouring pair to merge it everywhere.", "Reach the target in as few merges as you can: 3 points at par."],
    max: MERGE_MAX,
    Component: lazy(() => import("./merge-master/Game")),
  },
  "context-packer": {
    intro: "Fill a context window so the model has what it needs, and no more.",
    howTo: [
      "Tap cards (or drag them) into the window.",
      "If it overflows, the oldest content is pushed out.",
      "Up to 3 points for each of 3 scenarios.",
    ],
    max: CONTEXT_MAX,
    Component: lazy(() => import("./context-packer/Game")),
  },
  "fact-or-fabrication": {
    intro: "Six confident answers, each with something made up. Find it.",
    howTo: ["Flag the claims you think are invented.", "+1 for each one found, −½ for each true claim you flag."],
    max: FACT_MAX,
    Component: lazy(() => import("./fact-or-fabrication/Game")),
  },
  "latency-race": {
    intro: "Two requests start together. Call which one is quicker, or dearer, before the race runs.",
    howTo: ["1 point for each of the 6 match-ups.", "Watch both: reading the prompt, then writing the answer."],
    max: LATENCY_MAX,
    Component: lazy(() => import("./latency-race/Game")),
  },
  "embedding-galaxy": {
    intro: "Turn meaning into position: place words, search by meaning and do maths with words.",
    howTo: ["Three rounds, up to 3 points each.", "Closer is better."],
    max: GALAXY_MAX,
    Component: lazy(() => import("./embedding-galaxy/Game")),
  },
  "turn-the-dial": {
    intro: "Turn the temperature and sample the model ten words at a time to finish three tasks.",
    howTo: ["1 point per task, with 8 presses of the sample button.", "Top-p stays locked until the next lesson."],
    max: DIAL_MAX,
    Component: lazy(() => import("./turn-the-dial/Game")),
  },
  "turn-the-dial-top-p": {
    intro: "Same machine, both dials. Use temperature and top-p to shape what can be picked.",
    howTo: ["1 point per task, with 8 presses of the sample button.", "A task is checked when you press Sample."],
    max: DIAL_MAX,
    Component: lazy(() => import("./turn-the-dial/TopPGame")),
  },
  "limit-or-not": {
    intro: "Sort ten jobs: what can a model do on its own, and what does it need help with?",
    howTo: ["Tap the bin the card belongs in, or drag it there.", "You can pick the cards in any order. 1 point per card."],
    max: LIMIT_MAX,
    Component: lazy(() => import("./limit-or-not/Game")),
  },
  "api-playground": {
    intro: "Build a request, watch it take three providers' shapes, and complete five missions.",
    howTo: ["Change the settings, then press Send. Nothing leaves your browser.", "1 point per mission."],
    max: MISSION_COUNT,
    Component: lazy(() => import("./api-playground/Game")),
  },
  "attention-beams": {
    intro: "See which words a model looks at, then put its pipeline together.",
    howTo: ["1 point per sentence.", "Up to 2 points for ordering the five stages."],
    max: ATTENTION_MAX,
    Component: lazy(() => import("./attention-beams/Game")),
  },
  "host-or-hosted": {
    intro: "Six teams need a model. Should they call an API, run their own, or both?",
    howTo: ["1 point for the best choice, ½ for a workable one.", "Watch what each choice trades away."],
    max: HOSTING_MAX,
    Component: lazy(() => import("./host-or-hosted/Game")),
  },
  "modality-match": {
    intro: "Eight real jobs: what goes into the model, and what comes out?",
    howTo: ["Pick the input, the output, and whether it must generate images or audio.", "1 point when all three are right."],
    max: MODALITY_MAX,
    Component: lazy(() => import("./modality-match/Game")),
  },
  "model-matchmaker": {
    intro: "Match each job to a model that meets its needs without overpaying.",
    howTo: ["Pick a model type, and add routing if it helps.", "Up to 2 points for each of 6 jobs."],
    max: MATCHMAKER_MAX,
    Component: lazy(() => import("./model-matchmaker/Game")),
  },
  "brief-the-bot": {
    intro: "Build a prompt from chips and get the reply the goal asks for.",
    howTo: ["Add chips, press Run, and read what the checklist says.", "2 points if every check passes first time, 1 if it takes more runs."],
    max: BRIEF_MAX,
    Component: lazy(() => import("./brief-the-bot/Game")),
  },
  "system-or-user": {
    intro: "What belongs in the system instruction, and how do you fix it when a reply goes wrong?",
    howTo: ["Round 1: sort eight sentences. Round 2: fix four conversations.", "1 point each."],
    max: ROLE_MAX,
    Component: lazy(() => import("./system-or-user/Game")),
  },
  "example-picker": {
    intro: "Choose the few-shot examples, then see how a toy model handles messages it hasn't seen.",
    howTo: ["Three tasks, each tested on 8 hidden messages.", "Up to 3 points for each task."],
    max: EXAMPLE_MAX,
    Component: lazy(() => import("./example-picker/Game")),
  },
  "template-doctor": {
    intro: "Five templates produced bad prompts. Find the broken line and prescribe the fix.",
    howTo: ["1 point for finding the line, 1 for the fix.", "You get one try at each."],
    max: TEMPLATE_MAX,
    Component: lazy(() => import("./template-doctor/Game")),
  },
  "parse-or-fail": {
    intro: "Models were asked for a support ticket as JSON. Which replies can your code use?",
    howTo: ["Round 1: judge eight replies, and name the cause.", "Round 2: pick the cheapest fix for four failures. 1 point each."],
    max: PARSE_MAX,
    Component: lazy(() => import("./parse-or-fail/Game")),
  },
  "schema-smith": {
    intro: "Write a schema with switches, then see which replies it lets through.",
    howTo: ["Set each field's type and rules, then run six replies.", "3 points a round, minus 1 for each reply handled wrong."],
    max: SMITH_MAX,
    Component: lazy(() => import("./schema-smith/Game")),
  },
  "validation-station": {
    intro: "Predict what a Pydantic model does with each reply, then plug three leaks.",
    howTo: ["Round 1: passes, converts or fails? For a failure, name the field.", "Round 2: pick the better declaration. 1 point each."],
    max: STATION_MAX,
    Component: lazy(() => import("./validation-station/Game")),
  },
  "guard-the-pipeline": {
    intro: "You run Acme's refund flow. Decide what happens to each model reply.",
    howTo: ["Order the four check layers: up to 2 points.", "Then handle eight replies: 1 point for the right action and layer."],
    max: GUARD_MAX,
    Component: lazy(() => import("./guard-the-pipeline/Game")),
  },
  "prompt-diet": {
    intro: "A system prompt has grown out of control. Cut it down without breaking it, then budget one request.",
    howTo: ["Round 1: strike out lines and run the tests. Up to 8 points.", "Round 2: keep, summarise or drop each piece of context. Up to 4."],
    max: DIET_MAX,
    Component: lazy(() => import("./prompt-diet/Game")),
  },
  "ship-or-rollback": {
    intro: "Five prompt changes and their test results. What happens to each?",
    howTo: ["Decide, then say why. 1 point each.", "Read every category, not only the total."],
    max: SHIP_MAX,
    Component: lazy(() => import("./ship-or-rollback/Game")),
  },
  "prompt-or-code": {
    intro: "Ten requirements for a support assistant. Which belong in the prompt, and which in code?",
    howTo: ["Tap the bin the card belongs in, or drag it there.", "You can pick the cards in any order. 1 point per card."],
    max: OWNER_MAX,
    Component: lazy(() => import("./prompt-or-code/Game")),
  },
  "support-builder": {
    intro: "Design Acme's support assistant, then watch it handle six customers.",
    howTo: ["Make one choice for each of six stages: 1 point for the best.", "1 more point for each ticket your design handles."],
    max: SUPPORT_MAX,
    Component: lazy(() => import("./support-builder/Game")),
  },
  "pipeline-detective": {
    intro: "A RAG system gave bad answers. Find the stage that broke.",
    howTo: ["Order the pipeline: up to 2 points.","Then six traces: 1 point for each stage you name."],
    max: DETECTIVE_MAX,
    Component: lazy(() => import("./pipeline-detective/Game")),
  },
  "chunk-chopper": {
    intro: "Cut three documents into chunks so each question finds its whole answer.",
    howTo: ["Choose how to cut, then test. 3 tests for each document.","1 point for each question that passes."],
    max: CHOPPER_MAX,
    Component: lazy(() => import("./chunk-chopper/Game")),
  },
  "same-space": {
    intro: "Which chunk lands closest to the question? Then spot three pipeline mistakes.",
    howTo: ["1 point for each of 5 questions.","1 point for each of 3 mistakes."],
    max: SPACE_MAX,
    Component: lazy(() => import("./same-space/Game")),
  },
  "top-k-tuner": {
    intro: "Choose how many chunks to send, and the lowest score worth sending.",
    howTo: ["Set k for four questions: up to 2 points each.","Then one threshold for five: up to 2 points."],
    max: TOPK_MAX,
    Component: lazy(() => import("./top-k-tuner/Game")),
  },
  "stay-grounded": {
    intro: "Pick the answers that stay with their sources, then write the rule that asks for them.",
    howTo: ["1 point for each of 6 cases.","Up to 3 points for the instruction."],
    max: GROUNDED_MAX,
    Component: lazy(() => import("./stay-grounded/Game")),
  },
  "clean-the-extract": {
    intro: "Four documents came out of the parser in a mess. Clean each one up.",
    howTo: ["Choose the tools, then check the output.", "2 points if it is clean on the first check, 1 if later."],
    max: CLEAN_MAX,
    Component: lazy(() => import("./clean-the-extract/Game")),
  },
  "tag-the-chunk": {
    intro: "Give each chunk the facts your assistant will need, then give lonely chunks their context.",
    howTo: ["1 point for each of 5 requirements.", "1 point for each of 3 headers."],
    max: TAG_MAX,
    Component: lazy(() => import("./tag-the-chunk/Game")),
  },
  "index-keeper": {
    intro: "Documents change. Keep the vector index telling the truth, then help three teams pick a store.",
    howTo: ["1 point for each of 6 events.", "1 point for each team, when store and reason are both right."],
    max: KEEPER_MAX,
    Component: lazy(() => import("./index-keeper/Game")),
  },
  "graph-hopper": {
    intro: "Tune how widely a graph index searches, then decide who needs an index at all.",
    howTo: ["4 batches, 3 runs each: 2 points for good recall within budget.", "Then 3 situations, 1 point each."],
    max: HOPPER_MAX,
    Component: lazy(() => import("./graph-hopper/Game")),
  },
  "filter-first": {
    intro: "Five users, one index. Build the filter that gets each of them the right chunks and no others.",
    howTo: ["Set the filter and when it applies, then run the search once.", "Up to 2 points per user. Any leak scores 0."],
    max: FILTER_MAX,
    Component: lazy(() => import("./filter-first/Game")),
  },
  "hybrid-blender": {
    intro: "Predict which kind of search finds each answer, then find a mix that finds them all.",
    howTo: [
      "6 questions: pick every search that puts the answer in its top 3. 1 point for exactly the right set.",
      "Then mix the scores: one weight that passes all 6 is worth 2 points. 4 tries.",
    ],
    max: HYBRID_MAX,
    Component: lazy(() => import("./hybrid-blender/Game")),
  },
  "rerank-race": {
    intro: "Guess what a reranker will put first, then say when reranking can help at all.",
    howTo: ["4 questions with six candidates each, 1 point each.", "Then 3 failures: is reranking the fix? 1 point each."],
    max: RERANK_MAX,
    Component: lazy(() => import("./rerank-race/Game")),
  },
  "cite-check": {
    intro: "Four answers with citations. Check each sentence against the sources it was given.",
    howTo: [
      "For each sentence: supported, wrong source, not supported, or an ID that was never sent.",
      "1 point per sentence, 12 in all.",
    ],
    max: CITE_MAX,
    Component: lazy(() => import("./cite-check/Game")),
  },
  "retrieval-lab": {
    intro: "Read retrieval metrics off real ranked lists, then compare three setups and decide.",
    howTo: ["3 lists: pick the metric asked for.", "Then 4 decisions from a results table. 1 point each."],
    max: LAB_MAX,
    Component: lazy(() => import("./retrieval-lab/Game")),
  },
  "knowledge-builder": {
    intro: "Design Acme's knowledge assistant from end to end, then watch six questions run through it.",
    howTo: [
      "Make one choice at each of 6 stages: 1 point for each best choice.",
      "Then 6 questions run: 1 point for each one handled correctly.",
    ],
    max: KNOWLEDGE_MAX,
    Component: lazy(() => import("./knowledge-builder/Game")),
  },
  "tool-or-talk": {
    intro: "Decide when a model should reach for a tool, and write descriptions that make it choose well.",
    howTo: [
      "8 staff requests: pick a tool, answer directly, or say no tool can do it. The tool you pick really runs.",
      "Then 3 pairs of tool descriptions. 1 point each.",
    ],
    max: TALK_MAX,
    Component: lazy(() => import("./tool-or-talk/Game")),
  },
  "call-builder": {
    intro: "Be the code between the model and your tools: check each call, then build the follow-up request.",
    howTo: [
      "5 replies from the model: say what your code does with each. 1 point each.",
      "Then order the messages (2 points) and pick the call ID (1 point).",
    ],
    max: CALL_MAX,
    Component: lazy(() => import("./call-builder/Game")),
  },
  "loop-runner": {
    intro: "Predict what an agent loop does next, then set limits that stop the stuck tasks and spare the rest.",
    howTo: [
      "4 runs: what happens next? 1 point each.",
      "Then one set of limits for 5 tasks: 1 point for each handled well. 3 runs.",
    ],
    max: LOOP_MAX,
    Component: lazy(() => import("./loop-runner/Game")),
  },
  "next-move": {
    intro: "Play the model: think, pick the next action and read what comes back.",
    howTo: [
      "8 moves over 3 tasks. A wrong pick really runs, then the task goes on from the right one.",
      "Then find the bad step in 3 finished traces. 1 point each.",
    ],
    max: MOVE_MAX,
    Component: lazy(() => import("./next-move/Game")),
  },
  "state-keeper": {
    intro: "Keep a refund's state true to what the tools returned, whatever the model says.",
    howTo: [
      "5 steps: pick the state update your code makes. 1 point each.",
      "Then fix 3 situations. 1 point each.",
    ],
    max: STATE_MAX,
    Component: lazy(() => import("./state-keeper/Game")),
  },
  "plan-it": {
    intro: "Wire a plan the checker will accept, then decide what to do when the facts change.",
    howTo: ["2 plans: add the steps and say what each waits for. Up to 2 points each.", "Then 4 surprises: 1 point each."],
    max: PLAN_MAX,
    Component: lazy(() => import("./plan-it/Game")),
  },
  "remember-this": {
    intro: "Decide what an agent should remember, then trim a long chat without losing what matters.",
    howTo: ["Sort 8 things customers said. 1 point each.", "Pick one way to trim a chat: 1 point for each fact that survives."],
    max: REMEMBER_MAX,
    Component: lazy(() => import("./remember-this/Game")),
  },
  "pattern-picker": {
    intro: "Choose the simplest shape that does each job, then the fastest design that still works.",
    howTo: ["6 tasks: pick the shape. 1 point each.", "Then 2 designs on a simulated clock. 1 point each."],
    max: PATTERN_MAX,
    Component: lazy(() => import("./pattern-picker/Game")),
  },
  switchboard: {
    intro: "Send each request down the right lane, then decide how sure a classifier has to be.",
    howTo: ["8 requests: pick the lane. 1 point each.", "Then set one threshold for 12 requests: up to 2 points."],
    max: SWITCH_MAX,
    Component: lazy(() => import("./switchboard/Game")),
  },
  "retry-tuner": {
    intro: "Choose what to retry, then tune a crowd of clients so they don't flatten a struggling service.",
    howTo: ["6 failures: pick what your code does. 1 point each.", "Then set the retries: 1 point for each of 3 targets. 3 runs."],
    max: RETRY_MAX,
    Component: lazy(() => import("./retry-tuner/Game")),
  },
  "approval-desk": {
    intro: "Approve, edit or reject what an agent wants to do, then write the rule for what reaches your desk.",
    howTo: ["6 proposed actions with their evidence. 1 point each.", "Then pick the rules for a day's log: up to 2 points."],
    max: APPROVAL_MAX,
    Component: lazy(() => import("./approval-desk/Game")),
  },
  "graph-wire": {
    intro: "Wire two agent graphs from nodes and edges, then run them.",
    howTo: ["Pick a kind of edge, then tap where it starts and where it goes.", "1 point for each input that runs right, 3 runs per graph. Then up to 2 for matching."],
    max: GRAPH_MAX,
    Component: lazy(() => import("./graph-wire/Game")),
  },
  "handoff-hub": {
    intro: "Write the triage agent's choices for it: describe each specialist, then pick the right piece.",
    howTo: ["Pick a handoff description for each agent: 1 point per request routed right.", "Then 3 scenarios, 1 point each."],
    max: HANDOFF_MAX,
    Component: lazy(() => import("./handoff-hub/Game")),
  },
  "mcp-connect": {
    intro: "Follow an MCP session: the order of its messages, what is wrong in a log, and which transport to use.",
    howTo: ["Order 6 messages (2 points), judge 5 messages, then pick 3 transports."],
    max: MCP_MAX,
    Component: lazy(() => import("./mcp-connect/Game")),
  },
  "primitive-sort": {
    intro: "Design Acme's MCP server: what is a tool, what is a resource and what is a prompt?",
    howTo: ["Sort 8 capabilities into 3 bins. 1 point each.", "Then 3 questions about who is in control."],
    max: PRIMITIVE_MAX,
    Component: lazy(() => import("./primitive-sort/Game")),
  },
  "research-builder": {
    intro: "Design the AI Research Agent stage by stage, then watch six real questions go through it.",
    howTo: ["6 stage picks: 1 point for each best one.", "6 questions: 1 point for each your design handles."],
    max: RESEARCH_MAX,
    Component: lazy(() => import("./research-builder/Game")),
  },
  "contract-check": {
    intro: "Be the API: decide what each request gets back, then spot the changes that would break the apps already calling you.",
    howTo: ["6 requests: 1 point each.", "5 changes, safe or breaking: 1 point each."],
    max: CONTRACT_MAX,
    Component: lazy(() => import("./contract-check/Game")),
  },
  "stream-stitcher": {
    intro: "Be the browser: put a reply back together from network chunks cut in awkward places.",
    howTo: ["5 chunks: pick what the screen should show after each, 1 point each.", "5 situations, stream or not: 1 point each."],
    max: STITCH_MAX,
    Component: lazy(() => import("./stream-stitcher/Game")),
  },
  "fail-gracefully": {
    intro: "The model call failed. Choose what your code does next, and what the user is told.",
    howTo: ["6 failures: 1 point each.", "3 error bodies: 1 point for each good one."],
    max: FAIL_MAX,
    Component: lazy(() => import("./fail-gracefully/Game")),
  },
  "badge-check": {
    intro: "Be the checkpoint: decide who gets in, then where each secret lives.",
    howTo: ["6 requests: 1 point each.", "4 secrets: 1 point each."],
    max: BADGE_MAX,
    Component: lazy(() => import("./badge-check/Game")),
  },
  "who-can": {
    intro: "Apply Acme Assist's rules to real requests, then put each check in the right place.",
    howTo: ["8 requests: allow, 403 or 404, 1 point each.", "3 rules: 1 point each."],
    max: ACCESS_MAX,
    Component: lazy(() => import("./who-can/Game")),
  },
  "concurrency-lab": {
    intro: "Review five snippets for the mistakes that hurt an AI server, then tune one against a burst of 40 requests.",
    howTo: ["5 snippets: pick what is wrong with each, 1 point each.", "3 targets for the server: 1 point for each one met."],
    max: CONCURRENCY_MAX,
    Component: lazy(() => import("./concurrency-lab/Game")),
  },
  "job-board": {
    intro: "Decide which work belongs in a request, then run a queue of 30 documents with a crash, retries and a corrupt file.",
    howTo: ["6 features: request, job, scheduled job or batch API, 1 point each.", "3 targets for the queue: 1 point for each one met."],
    max: JOB_BOARD_MAX,
    Component: lazy(() => import("./job-board/Game")),
  },
  "cache-key": {
    intro: "Build the cache key for three endpoints, then keep a help-centre cache fresh through a policy change.",
    howTo: ["3 endpoints: 2 points for the best safe key, 1 for a safe one that hits less, 0 for a leak.", "2 freshness targets: 1 point for each one met."],
    max: CACHE_KEY_MAX,
    Component: lazy(() => import("./cache-key/Game")),
  },
  "close-enough": {
    intro: "Judge whether two questions share an answer, set a similarity threshold, and decide when a cache should not answer at all.",
    howTo: ["6 pairs: same answer or not, 1 point each.", "A threshold for 20 questions: 2 points for no wrong answers and enough hits, 1 for no wrong answers.", "3 questions: use, bypass or miss, 1 point each."],
    max: CLOSE_ENOUGH_MAX,
    Component: lazy(() => import("./close-enough/Game")),
  },
  "limit-setter": {
    intro: "Predict a token bucket, then set plan limits that stop a looping script without hurting ordinary users or the provider quota.",
    howTo: ["5 requests: allowed or 429, 1 point each.", "3 targets for a simulated day: 1 point for each one met.", "1 question: the right response to a request over the limit."],
    max: LIMIT_SETTER_MAX,
    Component: lazy(() => import("./limit-setter/Game")),
  },
  "tenant-guard": {
    intro: "Run six code paths as a user of one tenant and see whether another tenant's rows come back, then choose a tenancy design for three customers.",
    howTo: ["6 code paths: safe or leaks, 1 point each.", "3 customers: pick the design that fits, 1 point each."],
    max: TENANT_MAX,
    Component: lazy(() => import("./tenant-guard/Game")),
  },
  "route-planner": {
    intro: "Send five requests to the right model, then build a routing strategy that keeps quality, cuts cost and stays fast on a 40-request evaluation set.",
    howTo: ["5 requests: pick the model, 1 point each.", "3 targets for the strategy: 1 point for each one met."],
    max: ROUTE_MAX,
    Component: lazy(() => import("./route-planner/Game")),
  },
  "gateway-config": {
    intro: "Decide what belongs in an LLM gateway, then configure one and replay a day with a provider outage and a customer's runaway loop.",
    howTo: ["8 responsibilities: gateway or app, 1 point each.", "3 targets for the day: 1 point for each one met."],
    max: GATEWAY_MAX,
    Component: lazy(() => import("./gateway-config/Game")),
  },
  "budget-cutter": {
    intro: "Pick the first cost lever for five profiles, then choose up to four levers that halve Acme Assist's bill without hurting quality or speed.",
    howTo: ["5 cost profiles: pick the lever to pull first, 1 point each.", "3 targets for the levers: 1 point for each one met."],
    max: BUDGET_MAX,
    Component: lazy(() => import("./budget-cutter/Game")),
  },
  "launch-day": {
    intro: "Choose one option for each of six stages of Acme Assist's stack, then watch six launch-day incidents run through what you built.",
    howTo: ["6 stages: 1 point for each best choice.", "6 incidents: 1 point for each one your stack handles."],
    max: LAUNCH_MAX,
    Component: lazy(() => import("./launch-day/Game")),
  },
  "case-builder": {
    intro: "Pick the right grader for six expectations, then fill the gaps in a draft test set without adding duplicates or leaks.",
    howTo: ["6 expectations: pick the grader, 1 point each. You'll see what a wrong one gets wrong.", "A 30-case draft with 4 gaps: pick 4 of 8 cases to add, 1 point for each gap you fill."],
    max: CASE_BUILDER_MAX,
    Component: lazy(() => import("./case-builder/Game")),
  },
  "judge-the-judge": {
    intro: "Write a rubric for a model judge, name the habits it shows, and decide what to trust it with.",
    howTo: ["Pick 3 of 7 rubric lines, 1 point for each good one.", "3 diagnostic panels: name the habit, 1 point each.", "3 criteria: judge, code or person, 1 point each."],
    max: JUDGE_MAX,
    Component: lazy(() => import("./judge-the-judge/Game")),
  },
  "injection-inspector": {
    intro: "Tell prompt injections from honest messages, then change the app so four successful attacks do no harm.",
    howTo: ["8 messages: injection or legitimate, 1 point each.", "4 attacks that fool the simulated model: pick the change that makes each harmless, 1 point each."],
    max: INSPECTOR_MAX,
    Component: lazy(() => import("./injection-inspector/Game")),
  },
  "jailbreak-lab": {
    intro: "Name the technique behind six attempts, then read a red-team report for two setups and decide what it says.",
    howTo: ["6 described attempts: pick the technique, 1 point each.", "3 questions about the report: 1 point each."],
    max: JAILBREAK_MAX,
    Component: lazy(() => import("./jailbreak-lab/Game")),
  },
  "guardrail-tuner": {
    intro: "Place eight checks before or after the model, then tune them against 40 labelled messages without blocking honest customers.",
    howTo: ["8 checks: before or after the model, 1 point each.", "3 targets for the 40 messages: 1 point for each one met."],
    max: TUNER_MAX,
    Component: lazy(() => import("./guardrail-tuner/Game")),
  },
  "claim-checker": {
    intro: "Label ten claims as supported, contradicted or not in the sources, then pick the answer prompt that is honest without refusing too much.",
    howTo: ["10 claims in 3 answers: pick the verdict, 1 point each.", "2 prompts on 20 questions: pick the one that meets both targets, then the fix for what is left, 1 point each."],
    max: CLAIM_MAX,
    Component: lazy(() => import("./claim-checker/Game")),
  },
  "rag-doctor": {
    intro: "Say where each of six RAG answers went wrong, then read a scorecard for two configurations and two answer prompts and make three decisions.",
    howTo: ["6 cases: pick the diagnosis, 1 point each.", "A scorecard by category: 3 decisions, 1 point each."],
    max: DOCTOR_MAX,
    Component: lazy(() => import("./rag-doctor/Game")),
  },
  "hidden-orders": {
    intro: "Find the instruction hidden in five pieces of content, then set up an email agent so that nothing leaves and its ordinary work still gets done.",
    howTo: ["5 pieces of content: tap the hidden instruction, or say there is none, 1 point each.", "3 targets for the agent's setup: 1 point for each one met."],
    max: HIDDEN_MAX,
    Component: lazy(() => import("./hidden-orders/Game")),
  },
  "leak-hunter": {
    intro: "Spot the blocks that must not be in an assistant's context, then choose fixes against five extraction attempts.",
    howTo: ["6 blocks: may it be there, or must it not, 1 point each.", "3 targets for the fixes: 1 point for each one met."],
    max: LEAK_MAX,
    Component: lazy(() => import("./leak-hunter/Game")),
  },
  "access-matrix": {
    intro: "Allow or deny eight requests that go through the assistant, then add three tests to catch three bugs in a tool runner.",
    howTo: ["8 requests: allow or deny, 1 point each.", "Pick 3 of 6 tests: 1 point for each bug the suite catches."],
    max: MATRIX_MAX,
    Component: lazy(() => import("./access-matrix/Game")),
  },
  "isolation-suite": {
    intro: "Predict whether six probes find another tenant's canary, then build a suite of up to four probes that catches the bug in three future builds.",
    howTo: ["6 probes: leak or safe, 1 point each.", "Up to 4 probes from 8: 1 point for each buggy build they catch."],
    max: ISOLATION_MAX,
    Component: lazy(() => import("./isolation-suite/Game")),
  },
  "task-grader": {
    intro: "Judge six agent runs by the world they left behind, then choose which of three agents to trust with pass@k and pass^k.",
    howTo: ["6 runs: success or failure, 1 point each. The world's end state decides.", "3 decisions about three agents' repeated runs: 1 point each."],
    max: TASK_GRADER_MAX,
    Component: lazy(() => import("./task-grader/Game")),
  },
  "call-auditor": {
    intro: "Audit six tool calls against the calls that were expected, then pick how four kinds of argument should be compared.",
    howTo: ["6 calls: correct, wrong tool, invalid arguments, wrong value or unnecessary, 1 point each.", "4 arguments: pick the comparison rule, 1 point each."],
    max: AUDITOR_MAX,
    Component: lazy(() => import("./call-auditor/Game")),
  },
  "trace-review": {
    intro: "Find the bad step in four agent traces and say what kind it is, then pick the match mode for three tasks.",
    howTo: ["4 traces: tap the step (1 point) and name its kind (1 point).", "3 tasks: strict, in order or any order, 1 point each."],
    max: TRACE_MAX,
    Component: lazy(() => import("./trace-review/Game")),
  },
  "abuse-drill": {
    intro: "Predict what five attacks do to an unprotected agent, then pick the control that stops each one.",
    howTo: ["5 attacks: pick what happens, 1 point each.", "5 attacks again: pick the control that stops it, 1 point each."],
    max: ABUSE_MAX,
    Component: lazy(() => import("./abuse-drill/Game")),
  },
  "permission-trim": {
    intro: "Pick the narrowest setting that still works for five tools, then set a whole profile for the ops agent and test it.",
    howTo: ["5 tools: pick the narrowest setting that still does the job, 1 point each.", "3 targets for the profile: 1 point for each one met."],
    max: TRIM_MAX,
    Component: lazy(() => import("./permission-trim/Game")),
  },
  "release-gate": {
    intro: "Set how four checks gate a release, then decide four candidate releases from their case-by-case diffs.",
    howTo: ["4 checks: hard gate, soft gate or report only, 1 point each.", "4 releases: ship, block or rerun (1 point), then what decided it (1 point)."],
    max: GATE_MAX,
    Component: lazy(() => import("./release-gate/Game")),
  },
  "trace-detective": {
    intro: "Read three slow or failing requests from their waterfalls, then work out why three traces came out broken.",
    howTo: ["3 traces, 2 questions each: tap the span that answers, 1 point each.", "3 broken traces: pick the cause, 1 point each."],
    max: DETECTIVE_TRACE_MAX,
    Component: lazy(() => import("./trace-detective/Game")),
  },
  "span-inspector": {
    intro: "Find where three agent runs went wrong in their traces, then decide what a production span should keep.",
    howTo: ["3 runs: tap the span (1 point) and name the problem (1 point).", "5 fields: capture, redact or drop, 1 point each."],
    max: SPAN_INSPECTOR_MAX,
    Component: lazy(() => import("./span-inspector/Game")),
  },
  "chunk-trail": {
    intro: "Trace six wrong or weak answers back through their retrieval spans, then pick what a retrieval span must record.",
    howTo: ["6 traces: pick the stage that broke, 1 point each.", "3 investigations: pick the missing field, 1 point each."],
    max: TRAIL_MAX,
    Component: lazy(() => import("./chunk-trail/Game")),
  },
  "log-sleuth": {
    intro: "Spot what's wrong with five log lines, then answer a support ticket with queries over a day of logs.",
    howTo: ["5 lines: pick the problem, 1 point each.", "3 questions: build a query from chips and run it once, 1 point each."],
    max: SLEUTH_MAX,
    Component: lazy(() => import("./log-sleuth/Game")),
  },
  "p95-hunter": {
    intro: "Read four latency panels, then find the slice behind three slow spells in a day of traffic.",
    howTo: ["4 panels: one question each, 1 point.", "3 slow spells: group and pick the slice (1 point), then the fix (1 point)."],
    max: P95_MAX,
    Component: lazy(() => import("./p95-hunter/Game")),
  },
  "spend-watch": {
    intro: "Say why five windows cost more, then set spend alerts and replay two weeks with three cost incidents.",
    howTo: ["5 spikes: read the breakdown and pick the cause, 1 point each.", "Alerts: 1 point for each of 3 targets, best of 3 runs."],
    max: SPEND_MAX,
    Component: lazy(() => import("./spend-watch/Game")),
  },
  "alert-desk": {
    intro: "Decide which requests really succeeded, then tune alerts against a day with four incidents.",
    howTo: ["6 requests: success, hard failure or soft failure, 1 point each.", "Alerts: 1 point for each of 3 targets, best of 3 runs."],
    max: ALERT_MAX,
    Component: lazy(() => import("./alert-desk/Game")),
  },
  "collector-config": {
    intro: "Decide what belongs in the app and what in the Collector, then sample a day of traces on a budget.",
    howTo: ["8 jobs: app or Collector, 1 point each.", "Sampling: 1 point for each of 3 targets, best of 3 runs."],
    max: COLLECTOR_MAX,
    Component: lazy(() => import("./collector-config/Game")),
  },
  "attribute-fixer": {
    intro: "Rename a service's own attributes to the conventional ones, then validate three spans.",
    howTo: ["8 attributes: pick the right name, 1 point each.", "3 spans: pick the 4 rows that are wrong, 1 point each."],
    max: FIXER_MAX,
    Component: lazy(() => import("./attribute-fixer/Game")),
  },
  "replay-desk": {
    intro: "Question a week of tool logs, then replay the run that refunded the wrong order and fix it.",
    howTo: ["5 questions: build a query from chips and run it once, 1 point each.", "3 steps: replay, pick the fix, pick the regression case, 1 point each."],
    max: REPLAY_MAX,
    Component: lazy(() => import("./replay-desk/Game")),
  },
  "audit-trail": {
    intro: "Decide what goes in the audit log, then find what was changed in a disputed refund's trail.",
    howTo: ["8 events: audit log, tool log or neither, 1 point each.", "3 questions on a 12-entry log, 1 point each."],
    max: AUDIT_MAX,
    Component: lazy(() => import("./audit-trail/Game")),
  },
  "night-shift": {
    intro: "Set up Acme Assist's telemetry, then see what it tells you during a night of incidents.",
    howTo: ["6 stages: pick one of 3 options, 1 point for each best pick.", "6 incidents: 1 point for each your setup handles."],
    max: NIGHT_MAX,
    Component: lazy(() => import("./night-shift/Game")),
  },
};
