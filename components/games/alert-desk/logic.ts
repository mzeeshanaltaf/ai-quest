/** Alert Desk: success or not, then alert rules replayed over the traffic day. */
import { ALERT_KINDS, ALERT_OPTIONS, alertIncidents, runAlerts, type AlertKind } from "@/data/topics/ai-observability/incidents";
import { classify, REASON_LABEL, type OutcomeClass, type OutcomeFields } from "@/lib/obs/outcomes";
import { clock } from "@/lib/obs/logs";
import type { RuleChoice, RuleSettings, TunerOutcome } from "../kit/AlarmTuner";

export interface SampleRequest {
  id: string;
  /** The fields as a log line shows them. */
  shown: [string, string][];
  fields: OutcomeFields;
}

export const REQUESTS: readonly SampleRequest[] = [
  {
    id: "clean",
    shown: [["feature", "reply"], ["status", "200"], ["validated", "yes"], ["fallback", "no"], ["feedback", "none"]],
    fields: { feature: "reply", status: 200 },
  },
  {
    id: "refusal",
    shown: [["feature", "reply"], ["status", "200"], ["reply", "“I'm not able to help with refunds.”"], ["fallback", "no"], ["feedback", "none"]],
    fields: { feature: "reply", status: 200, refused: true },
  },
  {
    id: "timeout",
    shown: [["feature", "knowledge"], ["status", "503"], ["error_type", "provider_timeout"]],
    fields: { feature: "knowledge", status: 503, errorType: "provider_timeout" },
  },
  {
    id: "wrong-order",
    shown: [["feature", "ops"], ["status", "200"], ["stop_reason", "final-answer"], ["asked to refund", "A-10234"], ["ledger", "refunded A-10243"]],
    fields: { feature: "ops", status: 200, stopReason: "final-answer", ledgerOk: false },
  },
  {
    id: "limited",
    shown: [["feature", "ops"], ["status", "429"], ["error_type", "rate_limited"]],
    fields: { feature: "ops", status: 429, errorType: "rate_limited" },
  },
  {
    id: "refund-done",
    shown: [["feature", "ops"], ["status", "200"], ["stop_reason", "final-answer"], ["asked to refund", "A-10501"], ["ledger", "refunded A-10501"]],
    fields: { feature: "ops", status: 200, stopReason: "final-answer", ledgerOk: true },
  },
];

export const CLASSES: { cls: OutcomeClass; text: string }[] = [
  { cls: "success", text: "Success" },
  { cls: "hard", text: "Hard failure" },
  { cls: "soft", text: "Soft failure" },
];

export function explain(request: SampleRequest): string {
  const { cls, reason } = classify(request.fields);
  if (cls === "success") return request.fields.feature === "ops" ? "The run finished and the ledger matches what was asked." : "A 2xx, validated, no fallback, not escalated, no thumbs-down.";
  return `${REASON_LABEL[reason!]}: ${cls === "hard" ? "it failed out loud, with an error status." : "it returned 200, and still didn't do the job."}`;
}

export const RULES: RuleChoice<AlertKind>[] = ALERT_KINDS.map((kind) => ({ kind, label: ALERT_OPTIONS[kind].label, levels: ALERT_OPTIONS[kind].values.map(ALERT_OPTIONS[kind].show) }));

const hhmm = (ms: number) => clock(ms).slice(0, 5);

export function runTuner(settings: RuleSettings<AlertKind>): TunerOutcome {
  const report = runAlerts(settings);
  const all = alertIncidents().length;
  const median = report.medianDelayMs === null ? null : Math.round(report.medianDelayMs / 60_000);
  return {
    targets: [
      { met: report.caught === all, text: `${report.caught} of ${all} incidents caught`, target: "all of them" },
      { met: report.falsePages.length <= 2, text: `${report.falsePages.length} false page${report.falsePages.length === 1 ? "" : "s"}`, target: "at most 2" },
      { met: median !== null && median <= 15, text: median === null ? "Nothing detected" : `Median time to detect: ${median} min`, target: "15 minutes or less" },
    ],
    incidents: report.incidents.map((i) => ({
      title: i.incident.title,
      caught: i.alarm !== null,
      result: i.alarm ? `caught at ${hhmm(i.alarm.at)}, ${Math.round(i.delayMs! / 60_000)} min after the first affected request` : "missed",
    })),
    falsePages: report.falsePages.map((a) => `${hhmm(a.at)} (${a.ruleId.replace("-", " ")})`),
  };
}
