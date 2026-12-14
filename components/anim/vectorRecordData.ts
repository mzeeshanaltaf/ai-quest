/** The table the VectorRecord animation fills: help-page chunks, then the manual's, then a query. */
import { docById } from "@/data/topics/rag/corpus";
import { HELP_INDEX } from "@/data/topics/rag/indexes";
import { questionById } from "@/data/topics/rag/questions";
import { chunkDocument } from "@/lib/rag/chunk";
import { filteredSearch } from "@/lib/rag/filter";
import { embed } from "@/lib/rag/toyEmbed";

/** The manual cut small enough to make four chunks. */
export const MANUAL = chunkDocument(docById("trailhead-2-manual"), { strategy: "sections", size: 45 });

/** A few rows from the other help pages. */
export const OTHERS = HELP_INDEX.filter((c) => c.meta.doc_id !== "trailhead-2-manual").filter((c) =>
  ["returns-policy#2", "shipping-policy#3", "ridgeline-boots-care#2"].includes(c.id),
);

export const ROWS = [...OTHERS, ...MANUAL];

export const QUESTION = questionById("split-pole");
export const HITS = filteredSearch(embed(QUESTION.concepts), ROWS, { k: 3, mode: "pre", filter: { access: ["public"] } });
