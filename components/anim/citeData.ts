/** A three-sentence answer and its sources. The third sentence cites a source that doesn't say it. */
import { STAFF_INDEX } from "@/data/topics/rag/indexes";

export const SOURCES = ["returns-policy#2", "returns-policy#4"].map((id) => STAFF_INDEX.find((c) => c.id === id)!);

export interface Sentence {
  text: string;
  cite: number;
  /** The span of the cited source that says it, or null when nothing does. */
  span: string | null;
}

export const ANSWER: readonly Sentence[] = [
  { text: "You have 30 days from delivery to return it.", cite: 1, span: "within 30 days of delivery" },
  { text: "The refund goes back to your original payment method.", cite: 2, span: "original payment method" },
  { text: "It arrives on the same day.", cite: 2, span: null },
];
