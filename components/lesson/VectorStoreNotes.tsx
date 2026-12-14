/** Lesson blocks about vector stores and parsing tools, from `data/facts.ts`, each with its "as of" date. */
import CodeBlock from "@/components/ui/CodeBlock";
import { FACTS, formatAsOf } from "@/data/facts";
import { PGVECTOR_QUERY, QDRANT_QUERY, QDRANT_REPLACE } from "./vectorSamples";

const ROWS = [
  ["kind", "What it is"],
  ["indexTypes", "Index types"],
  ["cosine", "Cosine search"],
  ["buildSettings", "Build settings"],
  ["searchSetting", "Search breadth"],
  ["filtering", "Filtering"],
  ["selective", "Very selective filters"],
  ["maxDimensions", "Most dimensions"],
  ["keyword", "Keyword search"],
  ["hybrid", "Hybrid search"],
] as const;

type Row = (typeof ROWS)[number][0];

const STORES = ["pgvector", "qdrant", "elasticsearch", "opensearch"] as const;

/** The same ideas in each of the roadmap's stores. `only` picks the rows. */
export function VectorStoreFields({ only }: { only: readonly Row[] }) {
  const rows = ROWS.filter(([key]) => only.includes(key));
  return (
    <div>
      <ul className="grid gap-3">
        {STORES.map((id) => {
          const store = FACTS.vectorStores[id];
          return (
            <li key={id} className="min-w-0 rounded-control border border-line px-4 py-3">
              <p className="font-semibold">{store.label}</p>
              <dl className="mt-2 flex flex-col gap-2 text-base">
                {rows.map(([key, label]) => (
                  <div key={key} className="flex flex-wrap gap-x-3">
                    <dt className="w-44 shrink-0 text-soft">{label}</dt>
                    <dd className="min-w-0 flex-1 basis-52 wrap-anywhere">{store[key] ?? "No limit given on the pages checked"}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-1 text-sm">
                <a
                  href={store.docs}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center rounded-sm underline decoration-brand-dark underline-offset-4"
                >
                  {store.label} docs
                </a>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-soft">
        From each project&apos;s docs, as of {formatAsOf(FACTS.vectorStores.asOf)}. Defaults and features change between versions,
        so check the docs for yours.
      </p>
    </div>
  );
}

export function PgvectorSample() {
  return <CodeBlock label={`SQL: ${FACTS.vectorStores.pgvector.label}`} code={PGVECTOR_QUERY} />;
}

export function QdrantSamples() {
  return (
    <div className="flex flex-col gap-3">
      <CodeBlock label={`Python: the same search with ${FACTS.vectorStores.qdrant.label}`} code={QDRANT_QUERY} />
      <CodeBlock label="Python: a document changed, so replace its chunks" code={QDRANT_REPLACE} />
    </div>
  );
}

export function ParsingToolNotes() {
  const { groups, asOf } = FACTS.parsingTools;
  return (
    <div>
      <ul className="flex flex-col gap-3 rounded-control border border-line px-4 py-3">
        {groups.map((group) => (
          <li key={group.label}>
            <p className="font-semibold">{group.label}</p>
            <ul className="mt-1 flex flex-col gap-1 text-base">
              {group.tools.map((tool) => (
                <li key={tool.name} className="min-w-0">
                  <a
                    href={tool.docs}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center rounded-sm font-medium underline decoration-brand-dark underline-offset-4"
                  >
                    {tool.name}
                  </a>
                  <p className="-mt-1.5 text-soft">{tool.does}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">
        Examples as of {formatAsOf(asOf)}, not a ranking or a recommendation. Try a few on your own documents.
      </p>
    </div>
  );
}
