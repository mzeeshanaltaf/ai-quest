/**
 * Model answers with made-up claims mixed in. The "true" claims must really be true: check any
 * change against the official documentation or the original source.
 */
export interface Claim {
  text: string;
  /** Set on made-up claims: what is wrong and how to check it. */
  fabricated?: string;
}

export interface Answer {
  asked: string;
  claims: Claim[];
}

export const ANSWERS: Answer[] = [
  {
    asked: "How do I shuffle a list in Python?",
    claims: [
      { text: "random.shuffle(items) reorders the list in place." },
      {
        text: "It returns the shuffled list, so you can write new_list = random.shuffle(items).",
        fabricated: "It returns None. Check the random module's documentation, or print the result.",
      },
      { text: "random.choice(items) picks one element from a list that isn't empty." },
      { text: "random.seed(42) makes the results repeatable." },
    ],
  },
  {
    asked: "Tell me about the paper “Attention Is All You Need”.",
    claims: [
      { text: "It introduced the Transformer architecture." },
      {
        text: "It was published in 2015.",
        fabricated: "It appeared in 2017. Check the paper's own page (arXiv 1706.03762).",
      },
      { text: "It did translation without recurrent layers." },
      {
        text: "Its sole author was Geoffrey Hinton.",
        fabricated: "It has eight authors, and Hinton isn't one of them. Read the author list on the paper.",
      },
    ],
  },
  {
    asked: "How do I print an object as readable JSON in JavaScript?",
    claims: [
      { text: "JSON.stringify(value, null, 2) indents the output by two spaces." },
      { text: "Object properties whose value is undefined are left out." },
      { text: "Date objects come out as ISO 8601 strings." },
      {
        text: "Pass { sortKeys: true } as the second argument to sort the keys.",
        fabricated: "There is no sortKeys option. Look up JSON.stringify on MDN: the second argument is a replacer.",
      },
    ],
  },
  {
    asked: "Which HTTP status codes should my API use?",
    claims: [
      { text: "404 means the resource was not found." },
      { text: "429 means the client is sending too many requests." },
      {
        text: "201 means the request was accepted but not processed yet.",
        fabricated: "201 means Created. “Accepted” is 202. Check the HTTP specification or MDN.",
      },
      { text: "503 means the service is unavailable." },
    ],
  },
  {
    asked: "What can I do with strings in Python?",
    claims: [
      { text: "text.split() with no arguments splits on runs of whitespace." },
      { text: "text.strip() removes whitespace from both ends." },
      {
        text: "text.reverse() reverses the string.",
        fabricated: "Strings have no reverse method. Run it and you get AttributeError; use text[::-1].",
      },
      { text: "Strings can't be changed after they are created." },
    ],
  },
  {
    asked: "Give me some background on Python.",
    claims: [
      { text: "Guido van Rossum created it." },
      { text: "Its first public release was in 1991." },
      {
        text: "It is named after the python snake.",
        fabricated: "It is named after the comedy group Monty Python. The official FAQ says so.",
      },
      { text: "It uses indentation to mark blocks of code." },
    ],
  },
];
