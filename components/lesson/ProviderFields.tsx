import { FACTS, formatAsOf, type ProviderId } from "@/data/facts";

const ROWS = [
  ["system", "System prompt"],
  ["messages", "Messages"],
  ["maxTokens", "Output limit"],
  ["stopNormal", "Finished normally"],
  ["stopLength", "Hit the limit"],
  ["usage", "Token usage"],
] as const;

const PROVIDERS: ProviderId[] = ["openai", "anthropic", "google"];

/** The same ideas under each provider's field names, from `data/facts.ts`. */
export default function ProviderFields({ only }: { only?: readonly (typeof ROWS)[number][0][] }) {
  const rows = only ? ROWS.filter(([key]) => only.includes(key)) : ROWS;
  return (
    <div>
      <ul className="grid gap-3">
        {PROVIDERS.map((id) => {
          const provider = FACTS.providers[id];
          return (
            <li key={id} className="rounded-control border border-line px-4 py-3">
              <p className="font-semibold">
                {provider.label} <span className="font-normal text-soft">· {provider.api}</span>
              </p>
              <dl className="mt-2 flex flex-col gap-1 text-base">
                {rows.map(([key, label]) => (
                  <div key={key} className="flex flex-wrap gap-x-3">
                    <dt className="w-36 shrink-0 text-soft">{label}</dt>
                    <dd className="min-w-0 font-mono text-sm break-words">{provider[key]}</dd>
                  </div>
                ))}
              </dl>
              {provider.apiNote && <p className="mt-2 text-sm text-soft">{provider.apiNote}</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-soft">
        Field names as of {formatAsOf(FACTS.providers.asOf)}. Providers add and rename fields, so check their current docs.
      </p>
    </div>
  );
}
