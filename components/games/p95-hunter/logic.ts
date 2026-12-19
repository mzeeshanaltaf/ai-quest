/** P95 Hunter: four latency panels, then the slow slice behind three bad spells. Every figure is computed. */
import { formatMs } from "@/components/anim/Waterfall";
import { LATENCY_DIMENSIONS, SLOW_PERIODS, streamed, TTFT_TARGET_MS, type LatencyDimension, type SlowPeriod } from "@/data/topics/ai-observability/incidents";
import { at, trafficDay } from "@/data/topics/ai-observability/traffic";
import { histogram, mergeHistograms, sliceScores, summarise, type SliceScore } from "@/lib/obs/metrics";
import type { DayRequest } from "@/lib/obs/traffic";
import { hashSeed, seededRandom } from "@/lib/random";

export interface Panel {
  id: string;
  title: string;
  rows: [string, string][];
  question: string;
  options: { text: string; why: string }[];
  answer: number;
}

const stats = (values: number[], keys: ("mean" | "p50" | "p95" | "p99")[]): [string, string][] => {
  const s = summarise(values);
  return keys.map((k) => [k, formatMs(s[k])]);
};

/** 95 requests at 2 s and 5 at 30 s. */
export const SKEWED = [...Array<number>(95).fill(2000), ...Array<number>(5).fill(30_000)];

/** Three servers' times to first token: two busy and quick, one small and slow. Illustrative. */
export function serverTimes(): number[][] {
  const make = (name: string, count: number, low: number, high: number) => {
    const rng = seededRandom(hashSeed(name));
    return Array.from({ length: count }, () => Math.round(low + rng() * (high - low)));
  };
  return [make("server-1", 400, 350, 900), make("server-2", 400, 350, 900), make("server-3", 40, 2500, 3500)];
}

export function serverFigures() {
  const servers = serverTimes();
  const p95s = servers.map((v) => summarise(v).p95);
  return {
    p95s,
    counts: servers.map((v) => v.length),
    average: p95s.reduce((a, b) => a + b, 0) / p95s.length,
    merged: summarise(servers.flat()).p95,
    buckets: mergeHistograms(servers.map((v) => histogram("ttft", v))).count,
  };
}

export function panels(): Panel[] {
  const day = trafficDay();
  const replies = day.requests.filter((r) => r.feature === "reply" && r.status === 200 && r.at >= at(13) && r.at < at(14)).map((r) => r.durationMs);
  const slow = streamed(at(10), at(10, 40)).map((r) => r.ttftMs!);
  const s = serverFigures();
  const skew = summarise(SKEWED);
  return [
    {
      id: "typical",
      title: "Reply feature, 13:00 to 14:00: total time",
      rows: stats(replies, ["mean", "p50", "p95", "p99"]),
      question: "Which number says how long a typical user waited?",
      options: [
        { text: "p50", why: "Right. Half the requests were faster and half slower: the middle of what people got." },
        { text: "p99", why: "That is the worst 1 in 100. It describes your unhappiest users, not the typical one." },
        { text: "The mean", why: "The mean is pulled around by the slowest requests, so it needn't match anyone's wait." },
      ],
      answer: 0,
    },
    {
      id: "target",
      title: "Time to first token, 10:00 to 10:40. Target: p95 under 2 s",
      rows: stats(slow, ["mean", "p50", "p95"]),
      question: "Is the target met?",
      options: [
        { text: "Yes: the mean is under 2 s", why: "The target is about p95. The mean hides the requests that waited longest." },
        { text: "No: p95 is over 2 s", why: "Right. More than 1 request in 20 waited over 2 s for its first token." },
        { text: "Yes: p50 is under 2 s", why: "p50 only says half were faster. The target is about the slowest 5%." },
      ],
      answer: 1,
    },
    {
      id: "hidden",
      title: "100 agent runs: 95 took 2 s, 5 took 30 s",
      rows: [
        ["mean", formatMs(skew.mean)],
        ["p50", formatMs(skew.p50)],
        ["p95", formatMs(skew.p95)],
      ],
      question: "What do these three numbers hide?",
      options: [
        { text: "Nothing: p95 is 2 s, so everyone is fine", why: "p95 stops just short of the slow 5 runs. p99 is 30 s." },
        { text: "That most runs take about 3.4 s", why: "No run took 3.4 s. The mean describes nobody." },
        { text: "A slow tail: 1 run in 20 takes 30 s", why: `Right. p99 is ${formatMs(skew.p99)}. Look at p99 as well as p95.` },
      ],
      answer: 2,
    },
    {
      id: "servers",
      title: "Three servers, time to first token",
      rows: s.p95s.map((p, i) => [`server ${i + 1} p95 (${s.counts[i]} requests)`, formatMs(p)]),
      question: "What is the p95 of all the requests together?",
      options: [
        { text: `The average of the three, ${formatMs(s.average)}`, why: `Percentiles don't average. The real p95 is ${formatMs(s.merged)}: the slow server has few requests.` },
        { text: "It can't be read off these: merge the servers' histograms", why: `Right. Merged, p95 is ${formatMs(s.merged)}, far from the average of ${formatMs(s.average)}.` },
        { text: `The largest, ${formatMs(Math.max(...s.p95s))}`, why: `That is one small server's tail. Across all requests p95 is ${formatMs(s.merged)}.` },
      ],
      answer: 1,
    },
  ];
}

export const DIMENSIONS = Object.keys(LATENCY_DIMENSIONS) as LatencyDimension[];

export const FIXES: Record<SlowPeriod["fix"], { text: string; why: string }> = {
  "trim-context": { text: "Trim or summarise the long documents for that tenant", why: "Time to first token grows with the input the model has to read." },
  "stable-prefix": { text: "Put the unchanging text back at the start of the prompt, so it is cached again", why: "A timestamp at the top means no two prompts start the same, so nothing is reused." },
  "shorter-timeout": { text: "Give up on the slow provider sooner, then fall back", why: "These requests waited out the whole timeout before the second provider was asked." },
};

export interface PeriodView {
  period: SlowPeriod;
  count: number;
  p95: number;
  /** Every slice of every dimension in this spell. */
  scores: SliceScore<DayRequest>[];
}

export function periodView(period: SlowPeriod): PeriodView {
  const items = streamed(period.from, period.to);
  return { period, count: items.length, p95: summarise(items.map((r) => r.ttftMs!)).p95, scores: sliceScores(items, LATENCY_DIMENSIONS, (r) => r.ttftMs!, TTFT_TARGET_MS) };
}

export const periodViews = () => SLOW_PERIODS.map(periodView);

/** Right when the slice accounts for the slowness as well as any slice does (two can cut out the same requests). */
export function isSlice(view: PeriodView, dimension: string, value: string): boolean {
  const picked = view.scores.find((s) => s.dimension === dimension && s.value === value);
  return picked !== undefined && picked.explains >= Math.max(...view.scores.map((s) => s.explains)) - 1e-9;
}

export const bestSlice = (view: PeriodView) => [...view.scores].sort((a, b) => b.explains - a.explains)[0];
