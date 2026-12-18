/** The AI Evaluation & Security lessons' code samples and facts. The facts are read from data/facts.ts. */
import CodeBlock from "@/components/ui/CodeBlock";
import { FACTS, formatAsOf } from "@/data/facts";
import { EVAL_SAMPLES } from "./evalSamples";

export function EvalSample({ name }: { name: keyof typeof EVAL_SAMPLES }) {
  const [label, code] = EVAL_SAMPLES[name];
  return <CodeBlock label={label} code={code} />;
}

function Cards({ items, note }: { items: readonly { id: string; label: string; rows: [string, string][] }[]; note: string }) {
  return (
    <div>
      <ul className="grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">{item.label}</p>
            <dl className="mt-2 flex flex-col gap-2 text-base">
              {item.rows.map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-3">
                  <dt className="w-36 shrink-0 text-soft">{label}</dt>
                  <dd className="min-w-0 flex-1 basis-60 wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">{note}</p>
    </div>
  );
}

export function EvalToolNotes() {
  const { examples, note, asOf } = FACTS.evalTools;
  return (
    <Cards
      items={examples.map((e) => ({ id: e.name, label: e.name, rows: [["What it is", e.line]] }))}
      note={`Examples, not recommendations, as of ${formatAsOf(asOf)}. ${note}`}
    />
  );
}

export function JudgeBiasNotes() {
  const { biases, agreement, asOf } = FACTS.llmJudge;
  return (
    <Cards
      items={biases.map((b) => ({
        id: b.id,
        label: b.name,
        rows: [
          ["What was found", b.finding],
          ["What helps", b.fix],
          ["Source", b.source],
        ],
      }))}
      note={`${agreement} Read ${formatAsOf(asOf)}.`}
    />
  );
}

export function InjectionGuidanceNotes() {
  const { sources, hierarchy, asOf } = FACTS.injectionGuidance;
  return (
    <Cards
      items={[
        ...sources.map((s) => ({ id: s.name, label: s.name, rows: [["Advice", s.advice]] as [string, string][] })),
        { id: "hierarchy", label: hierarchy.name, rows: [["Finding", hierarchy.finding]] as [string, string][] },
      ]}
      note={`Read ${formatAsOf(asOf)}. None of these says prompt-level defences can reach zero risk; all of them put rights and reach limits in code.`}
    />
  );
}

/** One line naming the OWASP entry for prompt injection and where it sits in the current list. */
export function OwaspNote() {
  const { promptInjection, edition, jailbreakNote, listUrl, asOf } = FACTS.owaspLlm;
  return (
    <p className="max-w-[68ch] text-base">
      The OWASP Top 10 for LLM Applications, {edition} edition, puts it first: <strong>{promptInjection}</strong>. {jailbreakNote}{" "}
      <a href={listUrl} target="_blank" rel="noopener" className="rounded-sm font-medium underline decoration-brand-dark underline-offset-4">
        The list
      </a>{" "}
      (read {formatAsOf(asOf)}).
    </p>
  );
}

export function RagMetricNotes() {
  const { metrics, note, asOf } = FACTS.ragEvalMetrics;
  return (
    <Cards
      items={metrics.map((m) => ({
        id: m.id,
        label: m.label,
        rows: [
          ["Ragas", m.ragas],
          ["DeepEval", m.deepeval],
        ],
      }))}
      note={`Two examples, not recommendations. ${note} Read ${formatAsOf(asOf)}.`}
    />
  );
}

export function DataRetentionNotes() {
  const { providers, note, asOf } = FACTS.dataRetention;
  return (
    <Cards
      items={Object.entries(providers).map(([id, p]) => ({
        id,
        label: p.label,
        rows: [
          ["Training", p.training],
          ["Retention", p.retention],
          ["Other options", p.options],
        ],
      }))}
      note={`As read ${formatAsOf(asOf)}. ${note}`}
    />
  );
}

/** A line naming the trifecta, its author and the date. */
export function TrifectaNote() {
  const { name, author, published, parts, definition, docs } = FACTS.injectionGuidance.trifecta;
  return (
    <p className="max-w-[68ch] text-base">
      <strong>{name}</strong> is {author}&apos;s name ({published.slice(0, 4)}) for an agent that has all three of: {parts.join(", ")}.{" "}
      {definition}{" "}
      <a href={docs} target="_blank" rel="noopener" className="rounded-sm font-medium underline decoration-brand-dark underline-offset-4">
        His post
      </a>
      .
    </p>
  );
}

export function McpSecurityNotes() {
  const { security, asOf, version } = FACTS.mcp;
  return (
    <Cards
      items={[
        { id: "consent", label: "Ask a person", rows: [["What it says", security.humanInTheLoop]] },
        { id: "annotations", label: "Don't trust what a server says about itself", rows: [["What it says", security.untrustedAnnotations]] },
        { id: "results", label: "Check what comes back", rows: [["What it says", security.toolResults]] },
        { id: "deputy", label: "Confused deputy", rows: [["What it says", security.confusedDeputy]] },
        { id: "passthrough", label: "Token passthrough", rows: [["What it says", security.tokenPassthrough]] },
      ]}
      note={`From the MCP specification, version ${version}, read ${formatAsOf(asOf)}. ${security.authorization}`}
    />
  );
}

/** What the 2026 OWASP entry pages say about the lesson's topic. */
export function OwaspNotes({ about }: { about: "indirect" | "secrets" | "hiddenContext" | "crossTenant" | "excessiveAgency" }) {
  const { notes, pages, listUrl, edition, asOf } = FACTS.owaspLlm;
  const url = {
    indirect: pages.promptInjection,
    secrets: pages.sensitiveInformation,
    hiddenContext: pages.hiddenContext,
    crossTenant: pages.vectorWeaknesses,
    excessiveAgency: pages.excessiveAgency,
  }[about];
  return (
    <p className="max-w-[68ch] text-base">
      OWASP&apos;s {edition} list: {notes[about]}{" "}
      <a href={url} target="_blank" rel="noopener" className="rounded-sm font-medium underline decoration-brand-dark underline-offset-4">
        The entry
      </a>{" "}
      (read {formatAsOf(asOf)}; <a href={listUrl} target="_blank" rel="noopener" className="rounded-sm font-medium underline decoration-brand-dark underline-offset-4">the whole list</a>).
    </p>
  );
}

export function GuardrailToolNotes() {
  const { examples, agentsSdk, asOf } = FACTS.guardrailTools;
  return (
    <Cards
      items={[
        ...examples.map((e) => ({
          id: e.name,
          label: e.name,
          rows: [
            ["What it checks", e.checks],
            ["How you use it", e.how],
          ] as [string, string][],
        })),
        { id: "agents", label: agentsSdk.name, rows: [["Where it runs", agentsSdk.note]] as [string, string][] },
      ]}
      note={`Examples, not recommendations: this list changes quickly. As of ${formatAsOf(asOf)}.`}
    />
  );
}

/** The two measures of repeated runs, their sources, and the advice to grade the outcome. */
export function AgentEvalMeasures() {
  const { passAtK, passHatK, outcomeAdvice, outcomeSource, asOf } = FACTS.agentEval;
  return (
    <Cards
      items={[
        { id: "passk", label: "pass@k", rows: [["What it measures", passAtK.definition], ["Source", passAtK.source]] },
        { id: "passhat", label: "pass^k", rows: [["What it measures", passHatK.definition], ["An example", passHatK.example], ["Source", passHatK.source]] },
        { id: "outcome", label: "Grade what the agent produced", rows: [["What it says", outcomeAdvice], ["Source", outcomeSource]] },
      ]}
      note={`Read ${formatAsOf(asOf)}.`}
    />
  );
}

export function AgentEvalToolNotes() {
  const { tools, note, asOf } = FACTS.agentEval;
  return (
    <Cards
      items={tools.map((t) => ({ id: t.name, label: t.name, rows: [["What it offers", t.line]] }))}
      note={`Examples, not recommendations, as of ${formatAsOf(asOf)}. ${note}`}
    />
  );
}

export function McpLeastPrivilegeNotes() {
  const { security, asOf, version } = FACTS.mcp;
  return (
    <Cards
      items={[
        { id: "scopes", label: "Give each server the narrowest scopes", rows: [["What it says", security.scopes]] },
        { id: "local", label: "Sandbox local servers", rows: [["What it says", security.localServers]] },
        { id: "tools", label: "Check inputs and limit calls", rows: [["What it says", security.toolsServer]] },
        { id: "annotations", label: "Don't trust what a server says about itself", rows: [["What it says", security.untrustedAnnotations]] },
      ]}
      note={`From the MCP specification, version ${version}, read ${formatAsOf(asOf)}. Tool descriptions aren't covered by the spec's trust rules, so treat a third-party tool's description as untrusted text.`}
    />
  );
}
