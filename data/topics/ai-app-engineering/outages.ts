/**
 * The simulated providers' bad days: two fictional providers and what each try on them returns.
 * The schedules and timings are made up (Illustrative); `lib/appeng/errors.ts` works through them.
 */
import type { RetryPolicy } from "@/lib/agents/retry";
import type { ChainOptions, Rung } from "@/lib/appeng/errors";

export const RETRY_POLICY: RetryPolicy = { maxAttempts: 2, baseSeconds: 1, capSeconds: 4, jitter: false };

export const CHAIN_OPTIONS: Omit<ChainOptions, "requestId"> = { policy: RETRY_POLICY, timeoutSeconds: 8, errorSeconds: 0.5, answerSeconds: 3 };

export const HELP_ANSWER = "Help-centre article: “Where is my order?”";

const providerA = (outcomes: Extract<Rung, { kind: "model" }>["outcomes"]): Rung => ({
  id: "a-large",
  label: "Provider A, large model",
  kind: "model",
  outcomes,
  internal: "ProviderError from api.provider-a.example, see trace",
});

const providerB = (outcomes: Extract<Rung, { kind: "model" }>["outcomes"]): Rung => ({
  id: "b-large",
  label: "Provider B, large model",
  kind: "model",
  outcomes,
});

const article = (answer: string | null): Rung => ({ id: "help", label: "Help-centre answer", kind: "stored", answer });

export interface Day {
  id: "ordinary" | "bad" | "worst";
  title: string;
  requestId: string;
  rungs: readonly Rung[];
}

export const DAYS: readonly Day[] = [
  {
    id: "ordinary",
    title: "One provider struggles",
    requestId: "req_7f3a",
    rungs: [providerA(["timeout", "provider-overloaded"]), providerB(["ok"]), article(HELP_ANSWER)],
  },
  {
    id: "bad",
    title: "Every model is down",
    requestId: "req_91c2",
    rungs: [providerA(["timeout", "provider-overloaded"]), providerB(["provider-overloaded", "provider-error"]), article(HELP_ANSWER)],
  },
  {
    id: "worst",
    title: "Nothing can answer",
    requestId: "req_c04e",
    rungs: [providerA(["provider-overloaded", "provider-overloaded"]), providerB(["provider-error", "timeout"]), article(null)],
  },
];
