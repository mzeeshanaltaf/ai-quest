/** Night Shift: a telemetry setup picked stage by stage, then run through the night's six incidents. */
import { BEST, INCIDENT_TITLE, night, STAGES, type Stage } from "@/data/topics/ai-observability/nightShift";
import { OUTCOME_LABEL, type IncidentReport, type TelemetryConfig } from "@/lib/obs/incident";

export { MAX_SCORE } from "./max";
export { INCIDENT_TITLE, night, OUTCOME_LABEL, STAGES };
export type { IncidentReport, Stage, TelemetryConfig };

export const isBest = (stage: Stage["id"], option: string) => BEST[stage] === option;

export const stageOf = (id: Stage["id"]) => STAGES.find((s) => s.id === id)!;

/** 1 point for each stage with its best pick, and 1 for each incident the setup handled. */
export function score(picks: TelemetryConfig, reports: readonly IncidentReport[]): number {
  return STAGES.filter((s) => isBest(s.id, picks[s.id])).length + reports.filter((r) => r.outcome === "handled").length;
}
