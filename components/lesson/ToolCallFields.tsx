/** Tool calling, reasoning and SDK retries for each provider, from `data/facts.ts`. */
import { FACTS, formatAsOf, type ProviderId } from "@/data/facts";

const ROWS = [
  ["declare", "Declare a tool"],
  ["call", "The call comes back as"],
  ["arguments", "Arguments"],
  ["stop", "Signals a call"],
  ["result", "Send the result as"],
  ["errorFlag", "Flag an error"],
  ["toolChoice", "Tool choice"],
  ["parallel", "Parallel calls"],
  ["strict", "Strict arguments"],
  ["builtIn", "Built-in tools"],
] as const;

const REASONING_ROWS = [
  ["turnOn", "How it is set"],
  ["returned", "What you get back"],
  ["passBack", "With tool results"],
] as const;

const PROVIDERS: ProviderId[] = ["openai", "anthropic", "google"];

function Providers({
  rows,
  note,
  api = true,
}: {
  rows: (id: ProviderId) => [label: string, value: string][];
  note: string;
  /** Name each provider's API beside it. */
  api?: boolean;
}) {
  return (
    <div>
      <ul className="grid gap-3">
        {PROVIDERS.map((id) => (
          <li key={id} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">
              {FACTS.providers[id].label} {api && <span className="font-normal text-soft">· {FACTS.providers[id].api}</span>}
            </p>
            <dl className="mt-2 flex flex-col gap-2 text-base">
              {rows(id).map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-3">
                  <dt className="w-44 shrink-0 text-soft">{label}</dt>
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

export default function ToolCallFields({ only }: { only?: readonly (typeof ROWS)[number][0][] }) {
  const rows = only ? ROWS.filter(([key]) => only.includes(key)) : ROWS;
  return (
    <Providers
      rows={(id) => rows.map(([key, label]) => [label, FACTS.toolCalling[id][key]])}
      note={`Field names as of ${formatAsOf(FACTS.toolCalling.asOf)}. Providers add and rename fields, so check their current docs.`}
    />
  );
}

const RETRY_ROWS = [
  ["byDefault", "Retries by default"],
  ["errors", "What it retries"],
  ["wait", "How long it waits"],
  ["change", "To change it"],
] as const;

/** What each official Python SDK retries without being asked (lesson I10). */
export function SdkRetryNotes() {
  return (
    <Providers
      api={false}
      rows={(id) => [["Python package", FACTS.sdkRetries[id].sdk], ...RETRY_ROWS.map(([key, label]): [string, string] => [label, FACTS.sdkRetries[id][key]])]}
      note={`As of ${formatAsOf(FACTS.sdkRetries.asOf)}. Check the version you have installed: defaults change.`}
    />
  );
}

export function ReasoningNotes() {
  return (
    <Providers
      rows={(id) => REASONING_ROWS.map(([key, label]) => [label, FACTS.reasoning[id][key]])}
      note={`As of ${formatAsOf(FACTS.reasoning.asOf)}. This changes quickly, and differs between models of one provider.`}
    />
  );
}
