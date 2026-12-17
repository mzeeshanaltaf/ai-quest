/** Gateway Config: sort eight responsibilities, then configure a gateway for a day with an outage and a loop. */
import { INCIDENT_LABEL, INCIDENT_WORLD, LOOP, OUTAGE, RESPONSIBILITIES, TARGET_ANSWERED } from "@/data/topics/ai-app-engineering/incidentDay";
import { answered, failuresBy, gatewayTargetsMet, judgeGateway, replayDay, type DayRun, type GatewayConfig, type GatewayVerdict, type Row } from "@/lib/appeng/gateway";
import type { SortCard } from "../kit/sorting";

export { MAX_SCORE } from "./max";
export { INCIDENT_LABEL, LOOP, OUTAGE, TARGET_ANSWERED };

export const TEST_RUNS = 3;

export type Bin = "gateway" | "app";
export const BINS = [
  { id: "gateway" as const, label: "In the gateway", hint: "Every call passes through it" },
  { id: "app" as const, label: "In your app", hint: "It needs your product's knowledge" },
];

export const CARDS: SortCard<Bin>[] = RESPONSIBILITIES.map((r) => ({ id: r.id, text: r.text, bin: r.bin, why: r.why }));

export const PRIMARY = [
  { value: "a-large", label: "Provider A, large" },
  { value: "a-small", label: "Provider A, small" },
  { value: "b-large", label: "Provider B, large (EU)" },
] as const;

export const FALLBACK = [
  { value: "none", label: "No fallback" },
  { value: "a-small", label: "Provider A, small" },
  { value: "b-small", label: "Provider B, small (EU)" },
  { value: "b-large", label: "Provider B, large (EU)" },
] as const;

export interface Settings {
  primary: GatewayConfig["primary"];
  fallback: NonNullable<GatewayConfig["fallback"]> | "none";
  retries: number;
  budgets: boolean;
  cache: boolean;
}

export interface DayOutcome {
  run: DayRun;
  verdict: GatewayVerdict;
  met: number;
  failures: ReturnType<typeof failuresBy>;
}

export function runDay(settings: Settings): DayOutcome {
  const config: GatewayConfig = { ...settings, fallback: settings.fallback === "none" ? null : settings.fallback };
  const run = replayDay(INCIDENT_WORLD, config);
  const verdict = judgeGateway(run, INCIDENT_WORLD, { answeredShare: TARGET_ANSWERED });
  return { run, verdict, met: gatewayTargetsMet(verdict), failures: failuresBy(run) };
}

/** `36000` → `10:00:00`. */
export const clock = (seconds: number) => {
  const s = Math.floor(seconds);
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

/** Some of the day's usage log for the debrief: the first failed ordinary request, the neighbours the loop hurt, the loop's last paid call. */
export function highlights(outcome: DayOutcome): Row[] {
  const rows = outcome.run.rows;
  const failed = rows.filter((r) => r.request.ordinary && !answered(r));
  const loopOk = rows.filter((r) => !r.request.ordinary && r.outcome === "ok");
  return [...failed.slice(0, 2), ...outcome.verdict.neighbours.slice(0, 2), ...(loopOk.length ? [loopOk[loopOk.length - 1]] : [])];
}
