import { FACTS, formatAsOf, type ProviderId } from "@/data/facts";

const ROWS = [
  ["request", "Request", true],
  ["jsonOnly", "JSON without a schema", false],
  ["schemaRules", "Schema rules", false],
  ["refusal", "Refusal", false],
  ["pydantic", "Pydantic (Python)", true],
  ["zod", "Zod (TypeScript)", true],
] as const;

const PROVIDERS: ProviderId[] = ["openai", "anthropic", "google"];

/** How each provider takes a schema, from `data/facts.ts`. `only` picks the rows. */
export default function StructuredOutputFields({ only }: { only: readonly (typeof ROWS)[number][0][] }) {
  const rows = ROWS.filter(([key]) => only.includes(key));
  return (
    <div>
      <ul className="grid gap-3">
        {PROVIDERS.map((id) => {
          const provider = FACTS.structuredOutputs[id];
          return (
            <li key={id} className="min-w-0 rounded-control border border-line px-4 py-3">
              <p className="font-semibold">
                {FACTS.providers[id].label} <span className="font-normal text-soft">· {provider.feature}</span>
              </p>
              <dl className="mt-2 flex flex-col gap-2 text-base">
                {rows.map(([key, label, isCode]) => (
                  <div key={key} className="flex flex-wrap gap-x-3">
                    <dt className="w-40 shrink-0 text-soft">{label}</dt>
                    <dd className={`min-w-0 flex-1 basis-56 ${isCode ? "font-mono text-sm leading-7 wrap-anywhere" : "break-words"}`}>{provider[key]}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1 text-sm">
                <a
                  href={provider.docs}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center rounded-sm underline decoration-brand-dark underline-offset-4"
                >
                  {FACTS.providers[id].label} docs
                </a>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-soft">
        As of {formatAsOf(FACTS.structuredOutputs.asOf)}. Names and rules change often, and not every model supports them, so check the current docs.
      </p>
    </div>
  );
}
