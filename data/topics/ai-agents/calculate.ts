/**
 * The arithmetic behind the `calculate` tool: `+ - * / %`, brackets, and one date minus another as a
 * count of days. A small parser, so no text from a model is ever run as code.
 */
export type Calculation = { ok: true; result: number; unit: "number" | "days" } | { ok: false; error: string };

interface Value {
  n: number;
  /** `n` is a day number: only a difference of two dates means anything. */
  date: boolean;
}

const DAY = 86_400_000;
const TOKEN = /\s*(\d{4}-\d{2}-\d{2}|\d+(?:\.\d+)?|[-+*/()%])/y;

export const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / DAY;

function tokenize(text: string): string[] | null {
  const out: string[] = [];
  TOKEN.lastIndex = 0;
  const source = text.trim();
  while (TOKEN.lastIndex < source.length) {
    const match = TOKEN.exec(source);
    if (!match) return null;
    out.push(match[1]);
  }
  return out;
}

export function calculate(expression: string): Calculation {
  const fail = (): Calculation => ({
    ok: false,
    error: `Can't work out "${expression}". Send numbers with + - * / %, or one date minus another, such as 2026-11-20 - 2026-11-08.`,
  });
  const tokens = tokenize(expression);
  if (!tokens?.length) return fail();
  let at = 0;
  const number = (n: number): Value => ({ n, date: false });

  function primary(): Value | null {
    const token = tokens![at++];
    if (token === "(") {
      const inner = sum();
      return tokens![at++] === ")" ? inner : null;
    }
    if (token === "-") {
      const value = primary();
      return value && !value.date ? number(-value.n) : null;
    }
    if (/^\d{4}-/.test(token ?? "")) {
      const time = Date.parse(token);
      return Number.isNaN(time) ? null : { n: time / DAY, date: true };
    }
    return /^\d/.test(token ?? "") ? number(Number(token)) : null;
  }

  function percent(): Value | null {
    let value = primary();
    while (value && tokens![at] === "%") {
      at++;
      value = value.date ? null : number(value.n / 100);
    }
    return value;
  }

  function product(): Value | null {
    let value = percent();
    while (value && (tokens![at] === "*" || tokens![at] === "/")) {
      const op = tokens![at++];
      const next = percent();
      if (!next || value.date || next.date) return null;
      value = number(op === "*" ? value.n * next.n : value.n / next.n);
    }
    return value;
  }

  let days = false;
  function sum(): Value | null {
    let value = product();
    while (value && (tokens![at] === "+" || tokens![at] === "-")) {
      const op = tokens![at++];
      const next = product();
      if (!next) return null;
      if (value.date || next.date) {
        if (op !== "-" || !value.date || !next.date) return null;
        days = true;
      }
      value = number(op === "+" ? value.n + next.n : value.n - next.n);
    }
    return value;
  }

  const value = sum();
  if (!value || value.date || at !== tokens.length || !Number.isFinite(value.n)) return fail();
  return { ok: true, result: Math.round(value.n * 1e6) / 1e6, unit: days ? "days" : "number" };
}
