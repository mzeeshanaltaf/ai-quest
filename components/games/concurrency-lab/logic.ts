/** Concurrency Lab: review five snippets, then tune a server that `lib/appeng/sim.ts` puts under a burst. */
import { FACTS } from "@/data/facts";
import { BURST, SIM_OPTIONS } from "@/data/topics/ai-app-engineering/traffic";
import { oneByOneSeconds, simulate, targetsMet as met, togetherSeconds, type ServerSetting, type SimResult } from "@/lib/appeng/sim";

export { MAX_SCORE } from "./max";

export type Verdict = "fine" | "blocks" | "sequential" | "floods";

export const VERDICT_LABELS: Record<Verdict, string> = {
  fine: "Fine as it is",
  blocks: "Blocks the event loop",
  sequential: "Runs one after another when it could run together",
  floods: "Floods the provider: no limit",
};

export const VERDICTS = Object.keys(VERDICT_LABELS) as Verdict[];

const { gather, semaphore, sleep } = FACTS.webStack.asyncio;

export interface Snippet {
  id: string;
  code: string;
  verdict: Verdict;
  why: string;
  /** Seconds each awaited call takes, for the snippet that runs calls in a row. */
  seconds?: number[];
}

export const SNIPPETS: readonly Snippet[] = [
  {
    id: "sync-client",
    code: `async def answer(question: str):
    reply = model.generate(question)   # model is a synchronous client
    return reply.text`,
    verdict: "blocks",
    why: "A synchronous call inside async code holds the whole event loop until the model answers. Every other request on this process waits. Use the SDK's async client and await it.",
  },
  {
    id: "sleep-loop",
    code: `async def call_with_retries(prompt):
    for attempt in range(3):
        try:
            return await model.generate(prompt)
        except RateLimited:
            time.sleep(2)   # wait, then try again`,
    verdict: "blocks",
    why: `time.sleep stops the event loop for 2 seconds, and with it every request on the process. Use await ${sleep}(2), which lets other work run while this one waits.`,
  },
  {
    id: "in-a-row",
    code: `async def load_context(order_id, user_id):
    order = await get_order(order_id)         # 1 s
    history = await get_history(user_id)      # 2 s
    docs = await search_docs(order.product)   # 3 s
    return order, history, docs`,
    verdict: "sequential",
    seconds: [1, 2, 3],
    why: `These calls don't need each other's results, but each waits for the one before. Start them together with ${gather}.`,
  },
  {
    id: "no-limit",
    code: `async def answer_all(questions):   # 500 of them
    return await ${gather}(
        *[model.generate(q) for q in questions]
    )`,
    verdict: "floods",
    why: `All 500 calls start at once, far past what the provider allows, so most come back as 429. Wrap the call in an ${semaphore} sized to the provider's limit.`,
  },
  {
    id: "capped",
    code: `limit = ${semaphore}(10)

async def one(q):
    async with limit:               # at most 10 at once
        return await model.generate(q)   # an async client

answers = await ${gather}(*[one(q) for q in questions])`,
    verdict: "fine",
    why: `The calls run together, the semaphore keeps them under the provider's limit, and the client is async. Nothing here blocks.`,
  },
];

const WRONG: Record<Verdict, string> = {
  fine: "It isn't fine: there is a real problem in these lines.",
  blocks: "Nothing here holds up the event loop.",
  sequential: "The calls here already run together, or there is only one.",
  floods: "The number of calls in flight is already limited, or small.",
};

export const snippetRounds = SNIPPETS.map((snippet) => ({
  snippet,
  answer: VERDICTS.indexOf(snippet.verdict),
  options: VERDICTS.map((v) => ({ text: VERDICT_LABELS[v], why: v === snippet.verdict ? snippet.why : WRONG[v] })),
}));

/** How long the in-a-row snippet takes each way. */
export const rowTimes = (seconds: readonly number[]) => ({ together: togetherSeconds(seconds), oneByOne: oneByOneSeconds(seconds) });

export const TEST_RUNS = 3;

export const runServer = (setting: ServerSetting) => simulate(BURST, setting, SIM_OPTIONS);
export const targetsMet = (result: SimResult) => met(result);
export { SIM_OPTIONS };

/** The request that waited longest, for "what moved the number". */
export function slowest(result: SimResult) {
  return result.outcomes.reduce((a, b) => (b.latency > a.latency ? b : a));
}
