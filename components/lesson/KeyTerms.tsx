export default function KeyTerms({ terms }: { terms: { term: string; definition: string }[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {terms.map(({ term, definition }) => (
        <div key={term} className="rounded-control border border-line px-4 py-3">
          <dt className="font-semibold">{term}</dt>
          <dd className="mt-0.5 text-[15px] leading-relaxed text-soft">{definition}</dd>
        </div>
      ))}
    </dl>
  );
}
