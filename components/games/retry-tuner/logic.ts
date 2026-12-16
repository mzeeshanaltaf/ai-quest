/** Retry Tuner: what to do with each failure, then settings `lib/agents/retry.ts` puts under load. */
import { callText } from "@/components/agents/describe";
import { COURIER_LOAD, FAILURE_CASES, writes, type FailureCase } from "@/data/topics/ai-agents/failures";
import { advise, simulate, type Advice, type LoadSettings } from "@/lib/agents/retry";

export { MAX_SCORE } from "./max";

export const ADVICE_LABELS: Record<Advice, string> = {
  backoff: "Retry after a wait",
  stop: "Don't retry",
  "check-first": "Check first, then retry with the same key",
  "feed-back": "Send the error back to the model",
};

export const ADVICE = Object.keys(ADVICE_LABELS) as Advice[];

const WRONG: Record<Advice, string> = {
  backoff: "Waiting and sending the same thing again doesn't deal with this one.",
  stop: "This failure can pass, or be fixed, so giving up is too soon.",
  "check-first": "There is nothing that could have happened twice to check for.",
  "feed-back": "The arguments were fine. The model has nothing to correct.",
};

export const adviceFor = (item: FailureCase) => advise(item.failure, { writes: writes(item.call) });

export const failureRounds = () =>
  FAILURE_CASES.map((item) => {
    const advice = adviceFor(item);
    return {
      item,
      call: callText(item.call),
      answer: ADVICE.indexOf(advice),
      options: ADVICE.map((a) => ({ text: ADVICE_LABELS[a], why: a === advice ? item.why : WRONG[a] })),
    };
  });

export const TEST_RUNS = 3;

export const runLoad = (settings: LoadSettings) => simulate(settings, COURIER_LOAD);

export const targetsMet = ({ met }: ReturnType<typeof runLoad>) => Number(met.success) + Number(met.peak) + Number(met.duplicates);
