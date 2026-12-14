/** Lesson blocks whose names and figures come from `data/facts.ts`, each with its "as of" date. */
import { FACTS, formatAsOf } from "@/data/facts";

const list = (items: readonly string[]) => items.join(", ");

function Rows({ rows, note }: { rows: [label: string, value: string][]; note: string }) {
  return (
    <div>
      <dl className="flex flex-col gap-2 rounded-control border border-line px-4 py-3 text-base">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap gap-x-3">
            <dt className="w-44 shrink-0 text-soft">{label}</dt>
            <dd className="min-w-0 flex-1 basis-52">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-soft">{note}</p>
    </div>
  );
}

export function OpenModelExamples() {
  const { families, localRunners, servingEngines, asOf } = FACTS.openModels;
  return (
    <Rows
      rows={[
        ["Open-weights families", list(families)],
        ["Run on your own computer", list(localRunners)],
        ["Serve many users", list(servingEngines)],
      ]}
      note={`Examples as of ${formatAsOf(asOf)}, not a ranking. A family can include models under different licences, and some that aren't open.`}
    />
  );
}

export function ImageTokenNotes() {
  const { anthropic, google, asOf } = FACTS.imageTokens;
  const { width, height, tokens } = anthropic.example;
  return (
    <Rows
      rows={[
        [
          "Anthropic (Claude)",
          `One token per ${anthropic.patchPx}×${anthropic.patchPx}-pixel patch. A ${width}×${height} image is ${tokens.toLocaleString("en-US")} tokens. Very large images are scaled down first.`,
        ],
        [
          "Google (Gemini)",
          `Up to ${google.smallMaxPx} pixels on both sides: ${google.tokensPerTile} tokens. Larger images are cut into ${google.tilePx}×${google.tilePx} tiles of ${google.tokensPerTile} tokens each. Newer models also have a media resolution setting that caps the tokens per image.`,
        ],
      ]}
      note={`From each provider's docs, as of ${formatAsOf(asOf)}. The rules differ between providers and models, so check before estimating costs.`}
    />
  );
}

export function EmbeddingModelNotes() {
  const { providers, openFamilies, asOf } = FACTS.embeddings;
  return (
    <div className="flex flex-col gap-3">
      {providers.map((p) => (
        <div key={p.label}>
          <p className="font-semibold">{p.label}</p>
          <dl className="mt-1 flex flex-col gap-2 rounded-control border border-line px-4 py-3 text-base">
            {[
              ["Models", p.models],
              ["Dimensions", p.dimensions],
              ["Vectors come", p.normalised],
              ["Questions vs chunks", p.queries],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap gap-x-3">
                <dt className="w-44 shrink-0 text-soft">{label}</dt>
                <dd className="min-w-0 flex-1 basis-52 wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="text-sm text-soft">
        Open-weights families you can run yourself include {list(openFamilies)}. Examples as of {formatAsOf(asOf)}, from each
        provider&apos;s docs. Models and sizes change often.
      </p>
    </div>
  );
}

export function ModelTiers() {
  const { large, mid, small, asOf } = FACTS.modelTiers;
  return (
    <Rows
      rows={[
        ["Large, or frontier", list(large)],
        ["Mid-sized", list(mid)],
        ["Small and fast", list(small)],
      ]}
      note={`Example names as of ${formatAsOf(asOf)}. They change often, and a model's size tier says little about whether it is good enough for your task.`}
    />
  );
}

export function ModelVersionNotes() {
  const { providers, asOf } = FACTS.modelVersions;
  return (
    <Rows
      rows={providers.map((p) => [p.label, p.note])}
      note={`From each provider's docs, as of ${formatAsOf(asOf)}. Even a fixed version can be retired, so plan to test the next one.`}
    />
  );
}

export function PromptRegistryNotes() {
  const { tools, asOf } = FACTS.promptRegistries;
  return (
    <Rows
      rows={tools.map((t) => [t.name, t.how])}
      note={`Two examples as of ${formatAsOf(asOf)}, not a recommendation. Files in git are a good start.`}
    />
  );
}

export function PromptCachingNotes() {
  const { providers, asOf } = FACTS.promptCaching;
  return (
    <Rows
      rows={providers.map((p) => [p.label, `${p.how} ${p.minimum} ${p.price}`])}
      note={`From each provider's docs, as of ${formatAsOf(asOf)}. All three only reuse a start that is exactly the same. Minimums, lifetimes and prices differ by model and change often.`}
    />
  );
}

const link = "inline-flex min-h-11 items-center rounded-sm font-medium underline decoration-brand-dark underline-offset-4";

export function RerankerNotes() {
  const { hosted, open, asOf } = FACTS.rerankers;
  const groups = [
    { label: "Hosted APIs", items: hosted.map((r) => ({ name: r.name, note: r.models, docs: r.docs })) },
    { label: "Open models you can run", items: open.map((r) => ({ name: r.name, note: `Licence: ${r.licence}`, docs: r.docs })) },
  ];
  return (
    <div>
      <ul className="flex flex-col gap-3 rounded-control border border-line px-4 py-3">
        {groups.map((group) => (
          <li key={group.label}>
            <p className="font-semibold">{group.label}</p>
            <ul className="mt-1 flex flex-col gap-1 text-base">
              {group.items.map((item) => (
                <li key={item.name} className="min-w-0 wrap-anywhere">
                  <a href={item.docs} target="_blank" rel="noopener" className={link}>
                    {item.name}
                  </a>
                  <p className="-mt-1.5 text-soft">{item.note}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">
        Examples as of {formatAsOf(asOf)}, not a ranking or a recommendation. Model names change often.
      </p>
    </div>
  );
}

export function CitationNotes() {
  const { providers, asOf } = FACTS.citations;
  return (
    <div className="flex flex-col gap-3">
      {providers.map((p) => (
        <div key={p.label} className="min-w-0 rounded-control border border-line px-4 py-3">
          <p className="font-semibold">{p.label}</p>
          <dl className="mt-1 flex flex-col gap-2 text-base">
            {[
              ["Turn it on", p.how],
              ["You get", p.returns],
              ["Note", p.note],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap gap-x-3">
                <dt className="w-44 shrink-0 text-soft">{label}</dt>
                <dd className="min-w-0 flex-1 basis-52 wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm">
            <a href={p.docs} target="_blank" rel="noopener" className={link}>
              {p.label} docs
            </a>
          </p>
        </div>
      ))}
      <p className="text-sm text-soft">From each provider&apos;s docs, as of {formatAsOf(asOf)}. These features change often.</p>
    </div>
  );
}
