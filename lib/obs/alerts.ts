/**
 * Alerts (lessons I6 and I7): rules evaluated over time, and how well they did against labelled
 * incidents: what they caught, what they missed, how often they paged for nothing and how long they
 * took. A rule reads a number for a slice at a moment and says whether it breaches; it fires once it
 * has breached for as long as it asks.
 */
import { burnRate, classify, countsAgainstSlo, fieldsOf, type Judged, type Slo } from "./outcomes";
import { DAY_MS, HOUR, rowUsd, totals, type UsageRow } from "./spend";
import type { DayRequest } from "./traffic";

/** The part of the system a rule or an incident is about, such as `{ tenant: "t-bikes" }`. */
export type Slice = Readonly<Record<string, string>>;

export interface AlertRule {
  id: string;
  /** The slices it watches, each on its own. `{}` is everything. */
  slices: readonly Slice[];
  /** The value for a slice at a moment, or `null` when there isn't enough to say. */
  read: (time: number, slice: Slice) => number | null;
  breaches: (value: number) => boolean;
  /** How long it must keep breaching before it fires. */
  forMs: number;
  /** The bad requests behind the value at a moment, for rules over requests. */
  evidence?: (time: number, slice: Slice) => readonly DayRequest[];
}

export interface Alarm {
  ruleId: string;
  slice: Slice;
  /** When it fired. */
  at: number;
  /** The last moment it was still breaching. */
  until: number;
  /** The value when it fired. */
  value: number;
  /** The bad requests behind it when it fired. */
  evidence?: readonly DayRequest[];
}

export interface Evaluation {
  from: number;
  to: number;
  stepMs: number;
  /** Breaches closer together than this are one alarm, not a second page. */
  quietMs: number;
}

export function evaluateRules(rules: readonly AlertRule[], { from, to, stepMs, quietMs }: Evaluation): Alarm[] {
  const alarms: Alarm[] = [];
  for (const rule of rules) {
    for (const slice of rule.slices) {
      let since: number | null = null;
      let open: Alarm | null = null;
      for (let time = from; time <= to; time += stepMs) {
        const value = rule.read(time, slice);
        if (value === null || !rule.breaches(value)) {
          since = null;
          continue;
        }
        since ??= time;
        // Back-to-back breaches are always the same alarm, however short the quiet period.
        if (open && time - open.until <= Math.max(quietMs, stepMs)) {
          open.until = time;
        } else if (time - since >= rule.forMs) {
          open = { ruleId: rule.id, slice, at: time, until: time, value, ...(rule.evidence ? { evidence: rule.evidence(time, slice) } : {}) };
          alarms.push(open);
        }
      }
    }
  }
  return alarms.sort((a, b) => a.at - b.at || a.ruleId.localeCompare(b.ruleId));
}

export interface AlertIncident {
  id: string;
  title: string;
  /** When the first affected request arrived. */
  from: number;
  to: number;
  slice: Slice;
  /** Which requests it made go wrong. */
  affects?: (request: DayRequest) => boolean;
}

/** Two slices can be about the same thing: they agree wherever both say something. */
export const sameSlice = (a: Slice, b: Slice) => Object.keys(a).every((k) => b[k] === undefined || b[k] === a[k]);

export interface IncidentResult {
  incident: AlertIncident;
  /** The first alarm that pointed at it, or `null` when nothing did. */
  alarm: Alarm | null;
  delayMs: number | null;
}

export interface AlertReport {
  alarms: readonly Alarm[];
  incidents: readonly IncidentResult[];
  caught: number;
  /** Alarms that pointed at no incident. */
  falsePages: readonly Alarm[];
  /** Over the incidents caught; `null` when none were. */
  medianDelayMs: number | null;
}

export function median(values: readonly number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** At least this share of an alarm's bad requests must be an incident's for the alarm to have seen it. */
export const EVIDENCE_SHARE = 1 / 3;

/**
 * An alarm is about an incident when it fires while the incident runs (or within `graceMs` after) and
 * their slices agree; one that is about none is a false page. It only *catches* the incident if the
 * requests that set it off include that incident's: a spike of errors during a day-long quality bug
 * has not detected the bug.
 */
export function matchIncidents(alarms: readonly Alarm[], incidents: readonly AlertIncident[], graceMs: number): AlertReport {
  const belongs = (alarm: Alarm, incident: AlertIncident) => alarm.at >= incident.from && alarm.at <= incident.to + graceMs && sameSlice(alarm.slice, incident.slice);
  const saw = ({ evidence }: Alarm, { affects }: AlertIncident) => !evidence || !affects || (evidence.length > 0 && evidence.filter(affects).length / evidence.length >= EVIDENCE_SHARE);
  const results = incidents.map((incident) => {
    const alarm = alarms.find((a) => belongs(a, incident) && saw(a, incident)) ?? null;
    return { incident, alarm, delayMs: alarm ? alarm.at - incident.from : null };
  });
  return {
    alarms,
    incidents: results,
    caught: results.filter((r) => r.alarm).length,
    // Judged the same way: an alarm whose bad requests are nobody's incident paged for nothing, even
    // if a long incident happened to be running somewhere else.
    falsePages: alarms.filter((a) => !incidents.some((i) => belongs(a, i) && saw(a, i))),
    medianDelayMs: median(results.flatMap((r) => (r.delayMs === null ? [] : [r.delayMs]))),
  };
}

// ---------------------------------------------------------------------------------------------
// Rules over the traffic day

/** The items with `from <= at < to`, from a list sorted by time. */
export function between<T>(sorted: readonly T[], atOf: (item: T) => number, from: number, to: number): T[] {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (atOf(sorted[mid]) < from) low = mid + 1;
    else high = mid;
  }
  const out: T[] = [];
  for (let i = low; i < sorted.length && atOf(sorted[i]) < to; i++) out.push(sorted[i]);
  return out;
}

const within = (r: DayRequest, slice: Slice) => Object.entries(slice).every(([k, v]) => String(r[k as keyof DayRequest]) === v);

interface WindowRule {
  id: string;
  threshold: number;
  windowMs: number;
  forMs: number;
  /** Fewer readings than this says nothing. */
  minCount: number;
  slices?: readonly Slice[];
}

const windowed = <T>(sorted: readonly T[], atOf: (item: T) => number, windowMs: number, keep: (item: T, slice: Slice) => boolean, minCount: number, value: (items: T[]) => number) => {
  return (time: number, slice: Slice) => {
    const items = between(sorted, atOf, time - windowMs, time).filter((i) => keep(i, slice));
    return items.length < minCount ? null : value(items);
  };
};

const share = <T>(test: (item: T) => boolean) => (items: T[]) => items.filter(test).length / items.length;

const evidenceFrom = <T>(sorted: readonly T[], atOf: (item: T) => number, windowMs: number, keep: (item: T, slice: Slice) => boolean, bad: (item: T) => boolean, request: (item: T) => DayRequest) => {
  return (time: number, slice: Slice) => between(sorted, atOf, time - windowMs, time).filter((i) => keep(i, slice) && bad(i)).map(request);
};

const itself = (r: DayRequest) => r;

/** Fires when the share of server errors goes over the threshold. */
export function errorRateRule(requests: readonly DayRequest[], rule: WindowRule): AlertRule {
  return {
    id: rule.id,
    slices: rule.slices ?? [{}],
    forMs: rule.forMs,
    breaches: (v) => v > rule.threshold,
    read: windowed(requests, (r) => r.at, rule.windowMs, within, rule.minCount, share((r) => r.status >= 500)),
    evidence: evidenceFrom(requests, (r) => r.at, rule.windowMs, within, (r) => r.status >= 500, itself),
  };
}

/** Fires when the error budget is being spent faster than `threshold` times the sustainable rate. */
export function burnRateRule(requests: readonly DayRequest[], slo: Slo, rule: WindowRule): AlertRule {
  const counted = requests.filter((r) => countsAgainstSlo(r));
  const bad = (r: DayRequest) => classify(fieldsOf(r)).cls !== "success";
  return {
    id: rule.id,
    slices: rule.slices ?? [{}],
    forMs: rule.forMs,
    breaches: (v) => v > rule.threshold,
    read: windowed(counted, (r) => r.at, rule.windowMs, within, rule.minCount, (items) => burnRate(share(bad)(items), slo)),
    evidence: evidenceFrom(counted, (r) => r.at, rule.windowMs, within, bad, itself),
  };
}

/** Fires when the judged pass rate of a slice falls under the threshold. */
export function qualityRule(judged: readonly Judged[], rule: WindowRule): AlertRule {
  return {
    id: rule.id,
    slices: rule.slices ?? [{}],
    forMs: rule.forMs,
    breaches: (v) => v < rule.threshold,
    read: windowed(judged, (j) => j.request.at, rule.windowMs, (j, slice) => within(j.request, slice), rule.minCount, share((j) => j.pass)),
    evidence: evidenceFrom(judged, (j) => j.request.at, rule.windowMs, (j, slice) => within(j.request, slice), (j) => !j.pass, (j) => j.request),
  };
}

/** Fires when the share of replies with a thumbs-down goes over the threshold. */
export function thumbsDownRule(requests: readonly DayRequest[], rule: WindowRule): AlertRule {
  const replies = requests.filter((r) => r.status === 200);
  return {
    id: rule.id,
    slices: rule.slices ?? [{}],
    forMs: rule.forMs,
    breaches: (v) => v > rule.threshold,
    read: windowed(replies, (r) => r.at, rule.windowMs, within, rule.minCount, share((r) => r.feedback === "down")),
    evidence: evidenceFrom(replies, (r) => r.at, rule.windowMs, within, (r) => r.feedback === "down", itself),
  };
}

// ---------------------------------------------------------------------------------------------
// Spend rules over a longer series

const rowsFor = (rows: readonly UsageRow[], slice: Slice) => rows.filter((r) => Object.entries(slice).every(([k, v]) => String(r[k as keyof UsageRow]) === v));

/** Dollars per hour of the series, per slice, worked out once. */
function hourly(rows: readonly UsageRow[]) {
  const memo = new Map<string, Map<number, UsageRow[]>>();
  return (slice: Slice) => {
    const key = JSON.stringify(slice);
    let byHour = memo.get(key);
    if (!byHour) {
      byHour = new Map();
      for (const row of rowsFor(rows, slice)) {
        const list = byHour.get(row.time);
        if (list) list.push(row);
        else byHour.set(row.time, [row]);
      }
      memo.set(key, byHour);
    }
    return byHour;
  };
}

/** Fires once the total spent since the series began passes the threshold: the month's budget alert. */
export function totalSpendRule(rows: readonly UsageRow[], rule: { id: string; thresholdUsd: number }): AlertRule {
  const at = hourly(rows);
  return {
    id: rule.id,
    slices: [{}],
    forMs: 0,
    breaches: (v) => v > rule.thresholdUsd,
    read: (time, slice) => {
      let usd = 0;
      for (const [hour, list] of at(slice)) if (hour < time) for (const row of list) usd += rowUsd(row);
      return usd;
    },
  };
}

/**
 * Today's spend so far against what is usual by this time of day (the middle value of the earlier
 * days, so one bad day doesn't move the baseline).
 */
export function dailySpendRule(rows: readonly UsageRow[], rule: { id: string; ratio: number; slices: readonly Slice[]; minUsd: number; history: number }): AlertRule {
  const at = hourly(rows);
  const soFar = (slice: Slice, day: number, time: number) => {
    let usd = 0;
    for (let hour = day * DAY_MS; hour < day * DAY_MS + (time % DAY_MS || DAY_MS); hour += HOUR) for (const row of at(slice).get(hour) ?? []) usd += rowUsd(row);
    return usd;
  };
  return {
    id: rule.id,
    slices: rule.slices,
    forMs: 0,
    breaches: (v) => v > rule.ratio,
    read: (time, slice) => {
      const day = Math.floor((time - 1) / DAY_MS);
      if (day < rule.history) return null;
      const usual = median(Array.from({ length: day }, (_, d) => soFar(slice, d, time)))!;
      const today = soFar(slice, day, time);
      return today < rule.minUsd || usual === 0 ? null : today / usual;
    },
  };
}

/** The cost of a successful task over the last few hours, against the same hours on earlier days. */
export function costPerTaskRule(rows: readonly UsageRow[], rule: { id: string; ratio: number; slices: readonly Slice[]; windowHours: number; history: number }): AlertRule {
  const at = hourly(rows);
  const perTask = (slice: Slice, end: number) => {
    const picked: UsageRow[] = [];
    for (let hour = end - rule.windowHours * HOUR; hour < end; hour += HOUR) picked.push(...(at(slice).get(hour) ?? []));
    return totals(picked).perSuccess;
  };
  return {
    id: rule.id,
    slices: rule.slices,
    forMs: 0,
    breaches: (v) => v > rule.ratio,
    read: (time, slice) => {
      const day = Math.floor((time - 1) / DAY_MS);
      if (day < rule.history) return null;
      const usual = median(Array.from({ length: day }, (_, d) => perTask(slice, time - (day - d) * DAY_MS)).filter((v) => v > 0));
      return usual ? perTask(slice, time) / usual : null;
    },
  };
}
