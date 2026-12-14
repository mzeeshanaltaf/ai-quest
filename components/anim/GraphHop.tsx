"use client";

import GraphMap, { GraphLegend } from "@/components/rag/GraphMap";
import AnimFrame from "./AnimFrame";
import { AFTER_HOP, GRAPH, K, narrow, NARROW, QUERY, TRUTH, WIDE, wide } from "./graphHopData";

const TOTAL = GRAPH.points.length;
const HOPS = narrow.hops.length;
/** The question, one frame per hop, the check against exact search, then the wider search. */
const FRAMES = HOPS + 3;

export default function GraphHop() {
  return (
    <AnimFrame
      label={`${TOTAL} points linked to their neighbours, and a question marked with a star. A search starts at one point and hops to whichever neighbour is closer to the question. It computes ${narrow.measured.length} of ${TOTAL} distances and finds ${narrow.hits} of the true ${K} nearest; the one it missed is crossed out. Searching more widely computes ${wide.measured.length} distances and finds ${wide.hits} of ${K}.`}
      caption={
        <>
          Hop towards the question, check only a few points. <span className="text-soft">Simplified: one layer; real HNSW indexes have several.</span>
        </>
      }
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f >= HOPS + 1 ? 3800 : f === 0 ? 2000 : 1100)}
    >
      {(frame) => {
        const hop = Math.min(frame, HOPS);
        const checking = frame === HOPS + 1;
        const widened = frame === HOPS + 2;
        const measured = widened ? new Set(wide.measured) : hop === 0 ? new Set([0]) : AFTER_HOP[hop - 1];
        const found = widened ? wide.found : narrow.found;
        const hits = widened ? wide.hits : narrow.hits;
        return (
          <div className="flex flex-col gap-2">
            <p className="min-h-10 text-sm font-semibold">
              {widened ? `Search breadth ${WIDE}` : `Search breadth ${NARROW}: hop to a closer neighbour until there is none`}
            </p>
            <GraphMap
              graph={GRAPH}
              query={QUERY}
              measured={measured}
              path={widened ? [] : narrow.hops.slice(0, hop)}
              truth={checking || widened ? TRUTH : []}
              found={found}
            />
            <p className="font-semibold tabular-nums">
              Distance computations: {measured.size} of {TOTAL}
              {/* Always laid out, so the figure keeps its height. */}
              <span className={`block ${checking || widened ? "" : "invisible"}`}>
                Found {hits} of the true {K} nearest.
              </span>
            </p>
            <GraphLegend />
          </div>
        );
      }}
    </AnimFrame>
  );
}
