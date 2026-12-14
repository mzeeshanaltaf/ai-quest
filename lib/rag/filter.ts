/**
 * Metadata filters (lesson I10). A filter narrows which chunks may come back. It can be applied
 * before ranking (pre-filtering), so only allowed chunks compete, or to the top k afterwards
 * (post-filtering), which can leave fewer than k results or none.
 */
import { search, type Hit, type SearchOptions } from "./search";
import type { Access, Chunk, DocMeta } from "./types";
import type { Vector } from "./vectors";

export interface Filter {
  /** The access groups that may be returned. Leaving it out returns every group. */
  access?: readonly Access[];
  status?: DocMeta["status"];
  language?: DocMeta["language"];
  doc_id?: string;
  /** An ISO date: only documents updated on or after it. */
  updatedSince?: string;
}

export type Role = "customer" | "staff" | "manager";

/** What each role may read. Code sets this from the session, never from what the user types. */
export const ACCESS: Record<Role, readonly Access[]> = {
  customer: ["public"],
  staff: ["public", "staff"],
  manager: ["public", "staff", "managers"],
};

export const matches = (meta: DocMeta, { access, status, language, doc_id, updatedSince }: Filter) =>
  (!access || access.includes(meta.access)) &&
  (!status || meta.status === status) &&
  (!language || meta.language === language) &&
  (!doc_id || meta.doc_id === doc_id) &&
  (!updatedSince || meta.updated_at >= updatedSince);

export type FilterMode = "pre" | "post";

export function filteredSearch(
  query: Vector,
  chunks: readonly Chunk[],
  { filter, mode, ...options }: SearchOptions & { filter: Filter; mode: FilterMode },
): Hit<Chunk>[] {
  if (mode === "pre")
    return search(
      query,
      chunks.filter((c) => matches(c.meta, filter)),
      options,
    );
  return search(query, chunks, options)
    .filter((hit) => matches(hit.item.meta, filter))
    .map((hit, i) => ({ ...hit, rank: i + 1 }));
}

/** The results this role should never have been sent. */
export const leaks = (hits: readonly Hit<Chunk>[], role: Role) => hits.filter((h) => !ACCESS[role].includes(h.item.meta.access));
