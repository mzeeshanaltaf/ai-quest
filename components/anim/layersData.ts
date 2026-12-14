/**
 * The four replies ValidationLayers drops through its sieves. Each `output` is a whole reply, so a test
 * can run it through Guard the Pipeline's `decide` and check it really is caught where the picture says.
 */
const refund = (patch: Record<string, unknown> = {}) =>
  JSON.stringify({ order_id: "A-10234", reason: "late", amount: 20, pickup_date: "2026-12-20", reply: "Sorry for the wait.", ...patch });

export interface Caught {
  output: string;
  /** The part of the output the picture shows. */
  shown: string;
  why: string;
}

/** In sieve order: parse, schema, values, safe to use. */
export const CAUGHT: Caught[] = [
  { output: `Sure! Here you go: ${refund()}`, shown: 'Sure! Here you go: {"order_id": …', why: "Not JSON" },
  { output: refund({ reason: "because" }), shown: '"reason": "because"', why: "Not an allowed value" },
  { output: refund({ order_id: "A-10999" }), shown: '"order_id": "A-10999"', why: "No such order" },
  { output: refund({ reply: "<script>alert(1)</script>" }), shown: '"reply": "<script>…"', why: "Would run in the page" },
];
