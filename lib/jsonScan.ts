/**
 * Finds where a string stops being JSON. `JSON.parse` decides *whether* it is JSON, but its messages
 * differ between browsers and don't say where to look. This says where, in the words Pydantic uses,
 * and notes which numbers were written as floats (`3.0`), which `JSON.parse` can't tell apart.
 */

export interface JsonSyntaxError {
  /** Offset of the character it tripped on (`text.length` when the text ran out). */
  index: number;
  line: number;
  column: number;
  message: string;
}

export interface JsonScan {
  error: JsonSyntaxError | null;
  /** Paths (`priority`, `items[0].price`) of numbers written with a point or an exponent. */
  floats: string[];
}

const NUMBER = /-?(?:0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/y;
const SPACE = " \t\n\r";

class Stop {
  constructor(
    readonly index: number,
    readonly message: string,
    readonly atEnd = false,
  ) {}
}

export function scanJson(text: string): JsonScan {
  let i = 0;
  const floats: string[] = [];

  const skip = () => {
    while (i < text.length && SPACE.includes(text[i])) i++;
  };
  const ranOut = (what: string): never => {
    throw new Stop(text.length, `EOF while parsing ${what}`, true);
  };
  const fail = (message: string): never => {
    throw new Stop(i, message);
  };

  function string(): string {
    const start = i++;
    for (;;) {
      if (i >= text.length) ranOut("a string");
      const c = text[i];
      if (c === '"') break;
      if (c < " ") fail("control character (\\u0000-\\u001F) found while parsing a string");
      if (c === "\\") {
        i++;
        if (i >= text.length) ranOut("a string");
        if (!/^(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.test(text.slice(i, i + 5))) fail("invalid escape");
      }
      i++;
    }
    i++;
    return JSON.parse(text.slice(start, i)) as string;
  }

  /** An object or an array: the part they share. */
  function list(close: "}" | "]", what: string, item: (index: number) => void) {
    i++;
    skip();
    if (text[i] === close) return void i++;
    for (let index = 0; ; index++) {
      if (i >= text.length) ranOut(what);
      item(index);
      skip();
      if (i >= text.length) ranOut(what);
      if (text[i] === close) return void i++;
      if (text[i] !== ",") fail(`expected \`,\` or \`${close}\``);
      i++;
      skip();
      if (text[i] === close) fail("trailing comma");
    }
  }

  function value(path: string): void {
    const c = text[i];
    if (c === undefined) ranOut("a value");
    if (c === "{") {
      return list("}", "an object", () => {
        if (text[i] !== '"') fail("key must be a string");
        const key = string();
        skip();
        if (i >= text.length) ranOut("an object");
        if (text[i] !== ":") fail("expected `:`");
        i++;
        skip();
        value(path ? `${path}.${key}` : key);
      });
    }
    if (c === "[") return list("]", "a list", (index) => value(`${path}[${index}]`));
    if (c === '"') return void string();
    if (c === "-" || (c >= "0" && c <= "9")) {
      NUMBER.lastIndex = i;
      const match = NUMBER.exec(text);
      if (!match) fail("invalid number");
      if (match![1] || match![2]) floats.push(path);
      i += match![0].length;
      // `01`: a number can't go on after a leading zero.
      if (/^-?0$/.test(match![0]) && /\d/.test(text[i] ?? "")) fail("invalid number");
      return;
    }
    const word = ["true", "false", "null"].find((w) => w[0] === c);
    if (!word) fail("expected value");
    for (const letter of word!) {
      if (i >= text.length) ranOut("a value");
      if (text[i] !== letter) fail("expected ident");
      i++;
    }
  }

  try {
    skip();
    value("");
    skip();
    if (i < text.length) fail("trailing characters");
    return { error: null, floats };
  } catch (stop) {
    if (!(stop instanceof Stop)) throw stop;
    const before = text.slice(0, stop.index);
    const lineStart = before.lastIndexOf("\n") + 1;
    return {
      error: {
        index: stop.index,
        line: before.split("\n").length,
        // At the end of the text the column counts what was read; otherwise it points at the culprit.
        column: stop.index - lineStart + (stop.atEnd ? 0 : 1),
        message: stop.message,
      },
      floats,
    };
  }
}
