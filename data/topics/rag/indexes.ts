/** The sets of chunks the games and animations search, built by the chunker. */
import { chunkAll, type ChunkOptions } from "@/lib/rag/chunk";
import { CORPUS, HELP_PAGES, readable } from "./corpus";

/** One chunk per section: what every game searches unless it says otherwise. */
export const SECTIONS: ChunkOptions = { strategy: "sections", size: 120 };

/** What a member of staff's search covers: current English documents, without the managers' ones or unread scans. */
export const STAFF_PAGES = readable(
  CORPUS.filter((d) => d.meta.status === "current" && d.meta.language === "en" && d.meta.access !== "managers"),
);

export const HELP_INDEX = chunkAll(HELP_PAGES, SECTIONS);
export const STAFF_INDEX = chunkAll(STAFF_PAGES, SECTIONS);
