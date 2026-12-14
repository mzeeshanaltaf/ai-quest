/**
 * A graph index drawn as points and links, with a search on it. Each state differs in shape as well
 * as color: measured points are bigger, the true nearest are ringed, and a missed one gets a cross.
 */
import type { Graph, Point } from "@/lib/rag/ann";

/** A five-pointed star centred on `point`. */
const star = ({ x, y }: Point, radius: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? radius * 0.45 : radius;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    return `${x + Math.cos(angle) * r},${y + Math.sin(angle) * r}`;
  }).join(" ");

export default function GraphMap({
  graph,
  query,
  measured,
  path = [],
  truth = [],
  found = [],
  entry = 0,
}: {
  graph: Graph;
  query?: Point;
  /** Points whose distance has been computed. */
  measured?: ReadonlySet<number>;
  /** The points hopped to, in order, joined by a thick line. */
  path?: readonly number[];
  /** The true nearest points: ringed, or crossed when the search didn't return them. */
  truth?: readonly number[];
  found?: readonly number[];
  entry?: number;
}) {
  const { points, links } = graph;
  return (
    <svg viewBox="0 0 100 100" className="mx-auto w-full max-w-md rounded-control border border-line bg-white">
      <g className="stroke-line" strokeWidth={0.25}>
        {links.flatMap((to, i) =>
          to.filter((j) => j > i).map((j) => <line key={`${i}-${j}`} x1={points[i].x} y1={points[i].y} x2={points[j].x} y2={points[j].y} />),
        )}
      </g>
      {path.length > 1 && (
        <polyline
          points={path.map((i) => `${points[i].x},${points[i].y}`).join(" ")}
          fill="none"
          className="stroke-intermediate-ink"
          strokeWidth={0.7}
          strokeLinejoin="round"
        />
      )}
      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={measured?.has(i) ? 1.25 : 0.7}
          className={measured?.has(i) ? "fill-intermediate-dark stroke-ink" : "fill-line-strong"}
          strokeWidth={measured?.has(i) ? 0.3 : 0}
        />
      ))}
      {/* Where every search starts. */}
      <rect x={points[entry].x - 1.6} y={points[entry].y - 1.6} width={3.2} height={3.2} fill="none" className="stroke-ink" strokeWidth={0.6} />
      {truth.map((i) => {
        const { x, y } = points[i];
        return found.includes(i) ? (
          <circle key={i} cx={x} cy={y} r={2.2} fill="none" className="stroke-brand-ink" strokeWidth={0.8} />
        ) : (
          <g key={i} className="stroke-[#a5262f]" strokeWidth={0.9} strokeLinecap="round">
            <line x1={x - 1.8} y1={y - 1.8} x2={x + 1.8} y2={y + 1.8} />
            <line x1={x - 1.8} y1={y + 1.8} x2={x + 1.8} y2={y - 1.8} />
          </g>
        );
      })}
      {query && <polygon points={star(query, 3.4)} className="fill-advanced-ink stroke-white" strokeWidth={0.4} />}
    </svg>
  );
}

/** What the shapes on the map mean. */
export function GraphLegend() {
  return (
    <p className="text-sm text-soft">
      <span aria-hidden>★</span> question · square: where every search starts · big dots: distance computed · green ring: true nearest,
      found · red cross: true nearest, missed
    </p>
  );
}
