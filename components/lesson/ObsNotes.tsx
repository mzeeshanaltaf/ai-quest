/** The AI Observability lessons' code samples and facts. The facts are read from data/facts.ts. */
import { ArrowDown, ArrowRight } from "lucide-react";
import CodeBlock from "@/components/ui/CodeBlock";
import { FACTS, formatAsOf } from "@/data/facts";
import { LEVEL_LABEL, RULES, SPAN_TYPE_LABEL, type SpanType } from "@/lib/obs/semconv";
import { OBS_SAMPLES } from "./obsSamples";

export function ObsSample({ name }: { name: keyof typeof OBS_SAMPLES }) {
  const [label, code] = OBS_SAMPLES[name];
  return <CodeBlock label={label} code={code} />;
}

function Arrow() {
  return (
    <>
      <ArrowRight aria-hidden className="hidden size-5 shrink-0 text-soft sm:block" />
      <ArrowDown aria-hidden className="size-5 shrink-0 self-center text-soft sm:hidden" />
    </>
  );
}

const box = "rounded-control border border-line bg-white px-3 py-2 text-center text-sm font-semibold";

/** The roadmap's diagram, "From black box to full visibility", as one line: the map of the topic. */
export function SignalMap() {
  const p = FACTS.observabilityPlatforms;
  const platforms = [p.langsmith.name, p.langfuse.name, p.phoenix.name, p.cloud.name];
  return (
    <figure className="rounded-card border border-line bg-mist p-4">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
        <ul aria-label="Signals" className="flex flex-col gap-1.5">
          {["Traces", "Metrics", "Logs"].map((s) => (
            <li key={s} className={box}>
              {s}
            </li>
          ))}
        </ul>
        <Arrow />
        <p className={`${box} border-brand-dark bg-brand-light`}>OpenTelemetry</p>
        <Arrow />
        <ul aria-label="Platforms" className="flex flex-col gap-1.5">
          {platforms.map((s) => (
            <li key={s} className={box}>
              {s}
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-sm text-soft">
        The roadmap&apos;s diagram, “From black box to full visibility”. This topic walks it from left to right; the last lesson wires it up.
      </figcaption>
    </figure>
  );
}

/** The W3C `traceparent` header from the specification, field by field. */
export function TraceparentNote() {
  const { example, spec, status } = FACTS.otel.traceContext;
  const [version, traceId, parentId, flags] = example.split("-");
  const rows: [string, string, string][] = [
    ["version", version, "the format version; 00 today"],
    ["trace ID", traceId, "16 bytes as 32 hex digits, the same on every span of the request"],
    ["parent ID", parentId, "the calling span, which the next service's span hangs under"],
    ["flags", flags, "01 means the caller is recording this trace (sampled)"],
  ];
  return (
    <div className="rounded-card border border-line px-4 py-3">
      <p className="font-mono text-sm wrap-anywhere">traceparent: {example}</p>
      <dl className="mt-2 flex flex-col gap-1.5 text-base">
        {rows.map(([label, value, what]) => (
          <div key={label} className="flex flex-wrap gap-x-3">
            <dt className="w-24 shrink-0 font-semibold">{label}</dt>
            <dd className="min-w-0 flex-1 basis-60">
              <span className="font-mono text-sm wrap-anywhere">{value}</span> <span className="text-soft">· {what}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-soft">
        From the {spec} specification ({status}). OpenTelemetry sends it by default: {FACTS.otel.env.propagators.name} defaults to “{FACTS.otel.env.propagators.default}”.
      </p>
    </div>
  );
}

/** The conventional names B2 uses, with the release and its status. */
export function GenAiNames() {
  const { attributes: a, release, status, statusNote, asOf, repository } = FACTS.genaiSemconv;
  const rows: [string, string][] = [
    ["Model asked for, and the one that answered", `${a.requestModel}, ${a.responseModel}`],
    ["Tokens in and out", `${a.inputTokens}, ${a.outputTokens}`],
    ["Why the model stopped", a.finishReasons],
    ["Tool name and call ID", `${a.toolName}, ${a.toolCallId}`],
    ["Agent name", a.agentName],
    ["Messages (opt-in)", `${a.inputMessages}, ${a.outputMessages}`],
  ];
  return (
    <div className="rounded-card border border-line px-4 py-3">
      <dl className="flex flex-col gap-1.5 text-base">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap gap-x-3">
            <dt className="w-52 shrink-0 text-soft">{label}</dt>
            <dd className="min-w-0 flex-1 basis-56 font-mono text-sm wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-soft">
        OpenTelemetry&apos;s GenAI semantic conventions, release {release}, status: {status}. {statusNote} Read in {formatAsOf(asOf)} from{" "}
        <a href={repository} className="underline underline-offset-4" target="_blank" rel="noopener">
          the conventions&apos; repository
        </a>
        .
      </p>
    </div>
  );
}

/** Libraries that create these spans for you. Examples only. */
export function InstrumentationNotes() {
  const { examples, asOf } = FACTS.otelGenaiInstrumentation;
  return (
    <div>
      <ul className="grid gap-3">
        {examples.map((e) => (
          <li key={e.name} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">
              {e.name} <span className="font-normal text-soft">· {e.maker}</span>
            </p>
            <p className="mt-1 text-base">{e.what}.</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">Examples, not recommendations, as of {formatAsOf(asOf)}.</p>
    </div>
  );
}

/** Where each provider reports cached and reasoning tokens, and whether they are inside the totals. */
export function UsageFieldNotes() {
  const { openai, anthropic, google, asOf } = FACTS.providers;
  return (
    <div>
      <ul className="grid gap-3">
        {[openai, anthropic, google].map((p) => (
          <li key={p.label} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">{p.label}</p>
            <dl className="mt-1 flex flex-col gap-1">
              {[
                ["Tokens", p.usage],
                ["Cached input", p.cachedUsage],
                ["Reasoning", p.reasoningUsage],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-3">
                  <dt className="w-28 shrink-0 text-soft">{label}</dt>
                  <dd className="min-w-0 flex-1 basis-52 font-mono text-sm wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">From each provider&apos;s API docs, {formatAsOf(asOf)}.</p>
    </div>
  );
}

/** The terms of a service level objective, and the workbook's starting alerts, from Google's SRE books. */
export function SloNotes() {
  const s = FACTS.slo;
  const terms: [string, string][] = [
    ["SLI", s.sli],
    ["SLO", s.slo],
    ["Error budget", s.errorBudget],
    ["Burn rate", s.burnRate],
  ];
  return (
    <div className="rounded-card border border-line px-4 py-3">
      <dl className="flex flex-col gap-1.5 text-base">
        {terms.map(([term, meaning]) => (
          <div key={term} className="flex flex-wrap gap-x-3">
            <dt className="w-28 shrink-0 font-semibold">{term}</dt>
            <dd className="min-w-0 flex-1 basis-56">{meaning}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm font-semibold">The SRE Workbook&apos;s starting alerts for a 99.9% objective</p>
      <ul className="mt-1 flex flex-col gap-1 text-base">
        {s.alerts.map((a) => (
          <li key={a.window}>
            <span className="font-semibold">{a.severity}</span> when {a.burnRate}× over {a.window} ({a.budgetUsed} of the budget gone)
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">
        Quoted from{" "}
        <a href={s.docs.objectives} className="underline underline-offset-4" target="_blank" rel="noopener">
          the SRE book
        </a>{" "}
        and{" "}
        <a href={s.docs.alerting} className="underline underline-offset-4" target="_blank" rel="noopener">
          the SRE Workbook
        </a>
        , read in {formatAsOf(s.asOf)}.
      </p>
    </div>
  );
}

/** The parts of OpenTelemetry, how stable each signal is in Python, and the settings read at start-up. */
export function OtelPartsNotes() {
  const { parts, pythonStatus, env, asOf } = FACTS.otel;
  return (
    <div className="rounded-card border border-line px-4 py-3">
      <dl className="flex flex-col gap-1.5 text-base">
        {parts.map((p) => (
          <div key={p.name} className="flex flex-wrap gap-x-3">
            <dt className="w-24 shrink-0 font-semibold">{p.name}</dt>
            <dd className="min-w-0 flex-1 basis-56">{p.what}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-base">
        In Python, traces are <strong>{pythonStatus.traces.toLowerCase()}</strong>, metrics <strong>{pythonStatus.metrics.toLowerCase()}</strong> and logs still in <strong>{pythonStatus.logs.toLowerCase()}</strong>.
      </p>
      <ul className="mt-2 flex flex-col gap-1 font-mono text-sm">
        {[env.serviceName, env.endpoint, env.sampler].map((e) => (
          <li key={e.name} className="wrap-anywhere">
            {e.name} <span className="text-soft">(default: {e.default})</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">From opentelemetry.io, {formatAsOf(asOf)}.</p>
    </div>
  );
}

/** The Collector processors the lesson names, and where each one ships. */
export function CollectorNotes() {
  const c = FACTS.otel.collector;
  const rows: [string, string][] = [
    [c.transform.name, `${c.transform.does} (it supersedes the older ${c.attributes.name} processor)`],
    [c.redaction.name, `${c.redaction.does} (in ${c.redaction.where})`],
    [c.filter.name, c.filter.does],
    [c.tailSampling.name, `decides which whole traces to keep, by policies such as ${c.tailSampling.policies.join(", ")} (in ${c.tailSampling.where}; it waits ${c.tailSampling.defaultWait} by default)`],
  ];
  return (
    <div className="rounded-card border border-line px-4 py-3">
      <dl className="flex flex-col gap-1.5 text-base">
        {rows.map(([name, what]) => (
          <div key={name} className="flex flex-wrap gap-x-3">
            <dt className="w-32 shrink-0 font-mono text-sm font-semibold wrap-anywhere">{name}</dt>
            <dd className="min-w-0 flex-1 basis-56">{what}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-base">{c.tailSampling.caveat}</p>
      <p className="mt-1 text-base">{c.batching}</p>
      <p className="mt-2 text-sm text-soft">From the Collector&apos;s component docs, {formatAsOf(FACTS.otel.asOf)}.</p>
    </div>
  );
}

/** How content capture is switched on, and why the default is off. */
export function CaptureSettingNote() {
  const { contentDefault, captureSetting } = FACTS.genaiSemconv;
  return (
    <p className="rounded-control border border-line bg-mist px-4 py-3 text-base">
      {contentDefault} The conventions name the setting <code className="font-mono text-sm wrap-anywhere">{captureSetting.conventions}</code>; the OpenTelemetry instrumentation for the OpenAI Python SDK reads{" "}
      <code className="font-mono text-sm wrap-anywhere">{captureSetting.openaiPython}</code>. {captureSetting.note}
    </p>
  );
}

const span = (type: SpanType) => (
  <div className="rounded-control border border-line px-4 py-3">
    <p className="font-semibold">{SPAN_TYPE_LABEL[type]}</p>
    <dl className="mt-1 flex flex-col gap-1">
      {(["required", "conditional", "recommended", "opt-in"] as const).map((level) => {
        const keys = RULES[type].filter((r) => r.level === level).map((r) => r.key);
        if (!keys.length) return null;
        return (
          <div key={level}>
            <dt className="text-sm font-semibold text-soft">{LEVEL_LABEL[level]}</dt>
            <dd className="font-mono text-sm wrap-anywhere">{keys.join(", ")}</dd>
          </div>
        );
      })}
    </dl>
  </div>
);

/** The attributes of a model call and a tool call, by requirement level. */
export function GenAiRequirements() {
  const { release, asOf, repository } = FACTS.genaiSemconv;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        {span("inference")}
        {span("tool")}
      </div>
      <p className="mt-2 text-sm text-soft">
        A selection from release {release}, read in {formatAsOf(asOf)} from{" "}
        <a href={repository} className="underline underline-offset-4" target="_blank" rel="noopener">
          the conventions&apos; repository
        </a>
        . An error also needs <code className="font-mono">{FACTS.genaiSemconv.attributes.errorType}</code>.
      </p>
    </div>
  );
}

/** Span names, the standard metrics and what changed in this release. */
export function GenAiMetricNotes() {
  const { spanNames, metrics, renames, retrieval, release } = FACTS.genaiSemconv;
  return (
    <div className="flex flex-col gap-2 text-base">
      <p>
        <strong className="font-semibold">Span names:</strong> a model call is <code className="font-mono text-sm wrap-anywhere">{spanNames.inference}</code>, a tool call{" "}
        <code className="font-mono text-sm wrap-anywhere">{spanNames.tool}</code>.
      </p>
      <p>
        <strong className="font-semibold">Metrics:</strong> histograms named <code className="font-mono text-sm wrap-anywhere">{metrics.inputTokens.name}</code>,{" "}
        <code className="font-mono text-sm wrap-anywhere">{metrics.outputTokens.name}</code> and <code className="font-mono text-sm wrap-anywhere">{metrics.duration.name}</code> (in seconds).
      </p>
      <p>
        <strong className="font-semibold">Retrieval:</strong> {retrieval}
      </p>
      <p>
        <strong className="font-semibold">Changed in {release}:</strong>{" "}
        {renames.map((r, i) => (
          <span key={r.from}>
            {i > 0 && "; "}
            <code className="font-mono text-sm wrap-anywhere">{r.from}</code> became <code className="font-mono text-sm wrap-anywhere">{r.to}</code>
            {r.what === "metric" && " (with a matching one for output tokens)"}
          </span>
        ))}
        .
      </p>
    </div>
  );
}

/** OpenTelemetry's own advice about custom names, and other AI conventions. */
export function CustomNamesNote() {
  const { customNames, otherConventions, statusNote } = FACTS.genaiSemconv;
  return (
    <div className="rounded-control border border-line bg-mist px-4 py-3 text-base">
      <p>
        OpenTelemetry&apos;s naming guide: &ldquo;{customNames.rule}&rdquo;{" "}
        <a href={customNames.url} className="underline underline-offset-4" target="_blank" rel="noopener">
          Read it
        </a>
        .
      </p>
      <p className="mt-1.5">{statusNote}</p>
      <p className="mt-1.5">{otherConventions.note}</p>
    </div>
  );
}

const LOG_KINDS = [
  { name: "Debug log", rows: ["What the code was doing", "Sampled or filtered by level", "Days to weeks", "Developers", "Rotated and deleted"] },
  { name: "Tool log", rows: ["What the agent did, to debug and replay", "Every call, never sampled", "Weeks to months", "Developers and on-call", "Not edited; expires"] },
  { name: "Audit log", rows: ["Evidence of who did what", "Every action that matters", "As long as your rules require", "Few people", "Append-only and tamper-evident"] },
];
const LOG_HEADINGS = ["For", "Completeness", "Kept", "Read by", "Changes"];

/** Debug, tool and audit logs side by side. Retention periods are typical, not rules. */
export function LogKinds() {
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-3">
        {LOG_KINDS.map((kind) => (
          <div key={kind.name} className="rounded-control border border-line px-3 py-2">
            <p className="font-semibold">{kind.name}</p>
            <dl className="mt-1 flex flex-col gap-1">
              {kind.rows.map((value, i) => (
                <div key={LOG_HEADINGS[i]}>
                  <dt className="text-sm text-soft">{LOG_HEADINGS[i]}</dt>
                  <dd className="text-[15px]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-soft">How long to keep each depends on your contracts and the law that applies to you.</p>
    </div>
  );
}

/** The roadmap's four platforms, with the same facts about each and no ranking. */
export function PlatformNotes() {
  const p = FACTS.observabilityPlatforms;
  return (
    <div>
      <ul className="grid gap-3">
        {[p.langsmith, p.langfuse, p.phoenix].map((platform) => (
          <li key={platform.name} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">
              <a href={platform.docs} className="underline underline-offset-4" target="_blank" rel="noopener">
                {platform.name}
              </a>{" "}
              <span className="font-normal text-soft">· {platform.maker}</span>
            </p>
            <dl className="mt-1 flex flex-col gap-1 text-base">
              {(
                [
                  ["Source", platform.source],
                  ["Runs", platform.hosting],
                  ["OpenTelemetry", platform.otel],
                  ["Beyond traces", platform.beyond],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm font-semibold text-soft">{label}</dt>
                  <dd>{value}.</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
        <li className="rounded-control border border-line px-4 py-3">
          <p className="font-semibold">
            {p.cloud.name} <span className="font-normal text-soft">· AWS, Azure, Google Cloud</span>
          </p>
          <ul className="mt-1 flex flex-col gap-2 text-base">
            {p.cloud.services.map((c) => (
              <li key={c.cloud}>
                <a href={c.docs} className="font-semibold underline underline-offset-4" target="_blank" rel="noopener">
                  {c.cloud}
                </a>
                : traces in {c.traces}, metrics in {c.metrics}, logs in {c.logs}. {c.otel}.
              </li>
            ))}
          </ul>
        </li>
      </ul>
      <p className="mt-2 text-sm text-soft">As of {formatAsOf(p.asOf)}, from each maker&apos;s own documentation, in the roadmap&apos;s order. Features and regions change: check before you choose.</p>
    </div>
  );
}
