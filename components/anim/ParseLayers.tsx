"use client";

import { motion } from "motion/react";
import { ScanLine } from "lucide-react";
import ExtractLines from "@/components/rag/Extract";
import { ROUNDS, SCAN } from "@/data/topics/rag/extractions";
import { clean, readAcross, type LayoutBox } from "@/lib/rag/clean";
import AnimFrame from "./AnimFrame";

const PAGE = ROUNDS.find((r) => r.id === "two-columns")!.extraction as { kind: "page"; boxes: readonly LayoutBox[] };
const BODY = PAGE.boxes.filter((b) => !b.cell);
const CELLS = PAGE.boxes.filter((b) => b.cell);
const columns = [0, 1].map((x) => BODY.filter((b) => b.x === x).map((b) => b.text));
const tableRows = CELLS.filter((c) => c.x === 0).map((name) => [name.text, CELLS.find((c) => c.x === 1 && c.y === name.y)!.text]);
const NAIVE = readAcross(BODY);
const FLAT = clean(PAGE, new Set()).at(-1)!.text;
const OCR = clean(SCAN, new Set(["ocr"]));

const HEADER = "Trailhead 2 tent manual";
const FOOTER = "Acme Outdoor · page 2";

/** A small "L" or "R" says which column a piece came from, so the tint isn't the only signal. */
function Piece({ side, text }: { side: 0 | 1; text: string }) {
  return (
    <span className={`rounded px-1 ${side ? "bg-advanced-light" : "bg-intermediate-light"}`}>
      <span className="mr-1 font-semibold">{side ? "R" : "L"}</span>
      {text}
    </span>
  );
}

const Page = () => (
  <div className="mx-auto w-full max-w-sm rounded-control border-2 border-ink p-2 text-[10px] leading-snug sm:text-[11px]">
    <p className="border-b border-line pb-1 text-soft">{HEADER}</p>
    <div className="mt-1 grid grid-cols-2 gap-2">
      {columns.map((lines, i) => (
        <div key={i}>
          {lines.map((line, j) => (
            <p key={j} className={j === 0 ? "font-semibold" : ""}>
              {line}
            </p>
          ))}
        </div>
      ))}
    </div>
    <table className="mt-2 w-full border-collapse">
      <tbody>
        {tableRows.map(([name, value]) => (
          <tr key={name} className="border border-line-strong">
            <td className="px-1">{name}</td>
            <td className="border-l border-line-strong px-1">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <p className="mt-2 border-t border-line pt-1 text-soft">{FOOTER}</p>
  </div>
);

const Naive = ({ table }: { table: boolean }) => (
  <div className="rounded-control bg-mist p-2 font-mono text-[11px] leading-relaxed">
    {NAIVE.map((line, i) => {
      const [left, right] = columns.map((c) => c[i]);
      return (
        <p key={i} className="flex flex-wrap gap-1">
          {left !== undefined && <Piece side={0} text={left} />}
          {right !== undefined && <Piece side={1} text={right} />}
          {left === undefined && right === undefined && line}
        </p>
      );
    })}
    <p className={`mt-1 ${table ? "rounded bg-[#ffe9e8] px-1 font-semibold" : ""}`}>{FLAT}</p>
  </div>
);

const Aware = () => (
  <div className="rounded-control bg-mist p-2 font-mono text-[11px] leading-relaxed">
    {columns.map((lines, i) => (
      <div key={i} className="mb-1">
        <p className="font-semibold"># {lines[0]}</p>
        <p>{lines.slice(1).join(" ")}</p>
      </div>
    ))}
    <p>| Field | Value |</p>
    <p>| --- | --- |</p>
    {tableRows.map(([name, value]) => (
      <p key={name}>
        | {name} | {value} |
      </p>
    ))}
  </div>
);

const Scan = ({ read, isStatic, playing }: { read: boolean; isStatic: boolean; playing: boolean }) => (
  <div className="flex flex-col gap-2">
    <div className="relative mx-auto flex w-full max-w-xs flex-col gap-1.5 overflow-hidden rounded-control border-2 border-ink bg-mist p-3">
      {/* A photo: lines of ink, no text. */}
      {[90, 75, 95, 60].map((width, i) => (
        <span key={i} className="h-2 rounded-full bg-line-strong" style={{ width: `${width}%` }} />
      ))}
      {!isStatic && !read && (
        <motion.span
          className="absolute inset-x-0 h-0.5 bg-brand-ink"
          animate={playing ? { top: ["5%", "95%", "5%"] } : { top: "5%" }}
          transition={{ duration: 2.4, repeat: playing ? Infinity : 0, ease: "linear" }}
        />
      )}
    </div>
    {read && (
      <motion.div initial={isStatic ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-control bg-mist p-2 font-mono text-[11px] leading-relaxed">
        <ExtractLines lines={OCR} />
      </motion.div>
    )}
  </div>
);

const TITLES = [
  "A two-column page with a table",
  "Naive extraction reads straight across",
  "…and the table becomes a stream of words",
  "Layout-aware extraction keeps the structure",
  "A scanned note: only a picture",
  "OCR reads it, and says where it is unsure",
];

const Heading = ({ index }: { index: number }) => (
  <p className="flex items-center gap-2 text-sm font-semibold">
    <ScanLine aria-hidden className="size-4 shrink-0" />
    {TITLES[index]}
  </p>
);

export default function ParseLayers() {
  return (
    <AnimFrame
      label={`A two-column manual page with a header, a footer and a specification table. Read straight across, the lines of the two columns interleave and the table becomes "${FLAT}". A layout-aware parser gives headings, paragraphs in reading order and a table. A scanned delivery note has no text until OCR reads it, and OCR marks the words it is unsure of, such as 0rder.`}
      caption="What ingestion extracts is all that retrieval can ever find. Look at it."
      illustrative
      frames={TITLES.length}
      frameMs={(f) => (f === 0 || f === 4 ? 2600 : 4000)}
    >
      {(frame, { isStatic, playing }) => (
        <div className="flex min-h-[21.5rem] flex-col gap-2">
          {isStatic ? (
            <>
              <Heading index={0} />
              <Page />
              <Heading index={1} />
              <Naive table />
              <Heading index={3} />
              <Aware />
              <Heading index={5} />
              <Scan read isStatic playing={false} />
            </>
          ) : (
            <>
              <Heading index={frame} />
              {frame === 0 && <Page />}
              {(frame === 1 || frame === 2) && <Naive table={frame === 2} />}
              {frame === 3 && <Aware />}
              {frame >= 4 && <Scan read={frame === 5} isStatic={false} playing={playing} />}
            </>
          )}
        </div>
      )}
    </AnimFrame>
  );
}
