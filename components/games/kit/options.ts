import type { Option } from "./PickOne";

/** An option that knows whether it is the right one, before the order is mixed. */
export interface RawOption extends Option {
  right?: boolean;
}

/**
 * Puts the options in the order `order` gives and finds the right one, so that the right answer isn't always
 * first. `order` is a permutation of the options' indexes.
 */
export function arrange(raw: readonly RawOption[], order: readonly number[]): { options: Option[]; answer: number } {
  const options = order.map((i) => ({ text: raw[i].text, why: raw[i].why }));
  return { options, answer: order.findIndex((i) => raw[i].right) };
}
