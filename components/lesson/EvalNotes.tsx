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
