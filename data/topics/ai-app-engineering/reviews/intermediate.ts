/** The Intermediate review (docs/curriculum/ai-app-engineering.md, "Intermediate review"). */
import type { ReviewQuestion } from "../../../types";

export const INTERMEDIATE_REVIEW: ReviewQuestion[] = [
  {
    id: "blocking-call",
    lesson: "async-processing",
    type: "mcq",
    question: "Under load, every request on this server gets slower, not just this one. Why?",
    exhibits: [
      {
        label: "Python · FastAPI",
        code: `async def reply(body):
    docs = await search_docs(body.message)
    time.sleep(0.5)                       # a short pause
    return await model.generate(build_prompt(body, docs))`,
      },
    ],
    options: [
      { text: "time.sleep blocks the whole event loop", why: "Right. For half a second nothing else on this process can run. Use await asyncio.sleep." },
      { text: "search_docs is a network call", why: "Awaiting a network call is what async is for: other requests run meanwhile." },
      { text: "The model call is awaited", why: "Awaiting it is correct. Other requests run while it waits." },
    ],
    answer: 0,
  },
  {
    id: "together",
    lesson: "async-processing",
    type: "mcq",
    question: "Three independent lookups take 2 s, 2 s and 4 s, so 8 s one after another. About how long do they take started together?",
    options: [
      { text: "2 seconds", why: "That is the fastest. You still wait for the slowest." },
      { text: "4 seconds", why: "Right. Together, the time is the slowest call." },
      { text: "8 seconds", why: "That is one after another." },
    ],
    answer: 1,
  },
  {
    id: "request-or-job",
    lesson: "background-jobs",
    type: "mcq",
    question: "Which of these belongs in a background job, not in the request?",
    options: [
      { text: "Streaming a chat reply to a customer who is waiting", why: "They are watching the screen. Answer in the request and stream it." },
      { text: "Embedding one search query so a search can start", why: "It is one small, fast call the next step needs right now." },
      { text: "Re-embedding 3,000 product descriptions after a model change", why: "Right. It takes a long time, and nobody needs the result this second." },
    ],
    answer: 2,
  },
  {
    id: "crash-duplicates",
    lesson: "background-jobs",
    type: "mcq",
    question: "A worker crashes after writing a document's chunks, before it says \"done\". The job runs again. If writes append, what is in the index?",
    options: [
      { text: "The chunks, once", why: "That is what replacing gives. Appending adds the second run's chunks to the first's." },
      { text: "Every chunk twice", why: "Right. This is why a job has to be idempotent: replace the document's chunks, never append." },
      { text: "Nothing, because the retry fails", why: "The retry runs normally. It just has no idea the first run wrote anything." },
    ],
    answer: 1,
  },
  {
    id: "wrong-tenant",
    lesson: "caching",
    type: "mcq",
    question: "A bookshop customer is shown Acme's returns policy from the cache. What is the likely cause?",
    exhibits: [{ label: "The cache key", code: "reply:{prompt_version}:{model}:{question}" }],
    options: [
      { text: "The TTL is too long", why: "A long TTL keeps entries longer. It doesn't send them to the wrong tenant." },
      { text: "The key has no tenant ID", why: "Right. Two tenants asking the same words share one entry, and the first to ask decides what both get." },
      { text: "The temperature is too high", why: "Temperature changes how the model writes. It has no effect on which entry is read." },
    ],
    answer: 1,
  },
  {
    id: "invalidate",
    lesson: "caching",
    type: "mcq",
    question: "Acme updates its returns policy. What makes sure nobody is served the old answer?",
    options: [
      { text: "Putting a policy version in the cache key", why: "Right. The update makes the old entries unreachable straight away." },
      { text: "Lowering the model's temperature", why: "That changes how the model writes, not what is stored." },
      { text: "Making the TTL longer", why: "A longer TTL keeps the old answers around for longer." },
    ],
    answer: 0,
  },
  {
    id: "threshold",
    lesson: "semantic-caching",
    type: "mcq",
    question: "Your semantic cache answers \"Can I return a gift card?\" with the answer about returning boots. What do you do?",
    options: [
      { text: "Lower the threshold, so more questions hit", why: "That makes false hits more likely, not less." },
      { text: "Raise the threshold, and test it on pairs like this one", why: "Right. A look-alike question must score below it. Check it against labelled pairs, then see what the hit rate costs." },
      { text: "Share the cache across tenants, so it has more to choose from", why: "That adds a leak and does nothing for this question." },
    ],
    answer: 1,
  },
  {
    id: "bucket",
    lesson: "rate-limiting",
    type: "mcq",
    question: "A token bucket holds 3 permits and gets 1 more each second. It starts full. Four requests arrive at 0 s and a fifth at 1.5 s. What happens?",
    options: [
      { text: "The fourth gets a 429, and the fifth is allowed", why: "Right. The first three empty the bucket. By 1.5 s one permit is back, and the 429 request took nothing." },
      { text: "All five are allowed", why: "Only 3 permits are there at 0 s." },
      { text: "The fourth and the fifth both get a 429", why: "The fifth arrives after 1.5 seconds of refill, so it finds a permit." },
    ],
    answer: 0,
  },
  {
    id: "token-limit",
    lesson: "rate-limiting",
    type: "mcq",
    question: "A caller sends 20 requests a minute, each with a 30,000-token prompt. The limit is 60 requests a minute. What is missing?",
    options: [
      { text: "A lower limit on requests", why: "They are well inside it. The request count isn't the problem." },
      { text: "A limit on LLM tokens", why: "Right. 600,000 tokens a minute passes a request limit untouched." },
      { text: "A longer Retry-After", why: "Nothing is being turned away, so nothing is waiting." },
    ],
    answer: 1,
  },
  {
    id: "problem-fix",
    lesson: "semantic-caching",
    type: "match",
    question: "Match each problem to its fix.",
    pairs: [
      { left: "Many requests wait while the server idles", right: "Async code" },
      { left: "A 10-minute task times out the request", right: "A background job" },
      { left: "The same question all day, at full price", right: "A cache" },
      { left: "A script stuck in a loop", right: "A rate limit" },
    ],
    why: "Each tool fits one problem: async uses the wait, a job moves slow work out of the request, a cache reuses answers, and a limit protects the service and the bill.",
  },
];
