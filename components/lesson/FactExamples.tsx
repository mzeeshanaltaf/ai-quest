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
