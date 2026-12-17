/** Limit Setter: predict a bucket, set two plans against a day of traffic, and pick the right response. */
import {
  BUCKET,
  BUCKET_TIMELINE,
  FREE_RPM,
  FREE_TOKENS,
  LIMIT_DAY,
  PRO_RPM,
  PRO_TOKENS,
  PROVIDER_QUOTA,
  THROTTLE_WITHIN,
} from "@/data/topics/ai-app-engineering/traffic";
import { judgeDay, replayDay, runTimeline, verdictsMet, type DayResult, type DayVerdict, type PlanSettings } from "@/lib/appeng/ratelimit";

export { MAX_SCORE } from "./max";
export { BUCKET, BUCKET_TIMELINE, FREE_RPM, FREE_TOKENS, LIMIT_DAY, PRO_RPM, PRO_TOKENS, PROVIDER_QUOTA, THROTTLE_WITHIN };

/** The ten requests, with what the bucket does to each. */
export const timeline = () => runTimeline(BUCKET, BUCKET_TIMELINE.times);

export const predictionRounds = () => {
  const rows = timeline();
  return BUCKET_TIMELINE.marked.map((index) => ({ index, at: BUCKET_TIMELINE.times[index], row: rows[index] }));
};

export const TEST_RUNS = 3;

export interface Plans {
  free: { rpm: number; tokens: number };
  pro: { rpm: number; tokens: number };
}

const settings = (p: { rpm: number; tokens: number }): PlanSettings => ({ requestsPerMinute: p.rpm, tokensPerDay: p.tokens });

export interface DayRun {
  result: DayResult;
  verdict: DayVerdict;
  met: number;
}

export function runPlans(plans: Plans): DayRun {
  const result = replayDay(LIMIT_DAY, { free: settings(plans.free), pro: settings(plans.pro) });
  const verdict = judgeDay(result, { quota: PROVIDER_QUOTA, throttleWithin: THROTTLE_WITHIN });
  return { result, verdict, met: verdictsMet(verdict) };
}

export const tokensLabel = (tokens: number) => (tokens === Infinity ? "no limit" : tokens >= 1_000_000 ? `${tokens / 1_000_000}M` : `${tokens / 1000}k`);

export const RESPONSES = [
  { text: "429 Too Many Requests, with a Retry-After header", right: true, why: "Right. 429 says \"slow down\" and Retry-After says for how long, so a well-behaved client waits and tries again." },
  { text: "500 Internal Server Error", right: false, why: "Nothing is broken on your side. A 500 would also make clients think retrying at once is worth it." },
  { text: "403 Forbidden", right: false, why: "They are allowed to use the API. They are only using it too fast, which is a 429." },
  { text: "Drop the request and send nothing back", right: false, why: "The client waits until it times out and has no idea why. Always answer, and say when to come back." },
] as const;
