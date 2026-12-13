# LLM Fundamentals: curriculum spec

Content source of truth for Phases 2–4. Each lesson block below gives:
- the lesson ID and slug,
- the Pathfinder **roadmap bite** (verbatim, from `data/roadmap.ts` lines 437–487),
- the **core explanation** (the lesson's "Explain" step expands on it),
- the points to cover,
- the **animation**,
- the **game** (ID, mechanics, scoring, data),
- ideas for the **checks**,
- the **key terms**.

Lesson anatomy and contracts are in [CLAUDE.md](../../CLAUDE.md). Write in plain words for developers new to AI. Each lesson takes about 6–10 minutes and has 8–12 steps.

## Topic hub copy
- **Title:** LLM Fundamentals. **Pathfinder island:** LLM Lighthouse (`dev-llm-lighthouse`). **Suggested duration:** 1–2 weeks.
- **Summary (verbatim from Pathfinder):** "Learn what LLMs are and how they behave. Understand the basic Transformer architecture conceptually, and learn the APIs of major providers. Don't focus on memorizing SDKs: understand the concepts."
- **Tools named by the roadmap:** OpenAI API, Anthropic API, Google API.
- **Level taglines:**
  - Beginner: "What is this thing?"
  - Intermediate: "How does it behave when I use it?"
  - Advanced: "What's inside, and which one should I pick?"

## General game rules
- A game takes 1–3 minutes and has a clear goal and a result screen.
- Score is `score / max`. Show "Best: x/y" from the store.
- Random rounds are seeded after mount (hydration rule).
- Every game gives an explanation after each answer. The learning happens in the feedback, not only in the score.
- Illustrative numbers carry the "Illustrative" tag.
- Real tokenization uses `lib/tokenizer.ts` (o200k_base), labelled "GPT-4o tokenizer; other models differ".

---

# Beginner: "What is this thing?"

## B1. What LLMs are: `llm-fundamentals/beginner/what-llms-are`
**Roadmap bite:** "Large language models: neural networks trained on huge amounts of text to predict the next token, which lets them write, summarise and answer."

**Explain:** An LLM is a neural network trained on huge amounts of text to do one job: predict the next token. Repeating that prediction one token at a time lets it write, summarise and answer questions. It generates the text that is *likely*; it does not look facts up in a database.

**Analogy:** your phone keyboard's autocomplete, scaled up to have read a large part of the internet and able to keep going for pages.

**Cover:**
- Prediction → sampling → append → repeat (the autoregressive loop).
- "Large" means billions of parameters and a lot of training text.
- What LLMs do well (language, summarising, code, reasoning-like behaviour) and that they don't "know" things the way a database does.
- A short history line: chatbots are LLMs plus instruction tuning.

**Animation (`NextTokenLoop`):** The prompt "The cat sat on the" is shown. Above the cursor, probability bars flicker (mat 0.41, floor 0.22, sofa 0.12 …). The top word is chosen and appended, and the loop repeats for 4 tokens. Illustrative.

**Game: Next-Token Roulette (`next-token-roulette`):**
- 6 rounds. Each round shows a prompt prefix; the learner picks the most likely next word from 4 chips.
- On reveal, the bars animate the (illustrative) probabilities and the chosen word is appended.
- In round 6 the learner builds a whole sentence of 4 picks, and the game shows how each choice changes the next distribution.
- Score: 1 point when the pick is the top-1 word, ½ point for the second most likely. max = 6.
- Data: hand-authored prefixes with candidate lists and probabilities in the game's config file.

**Checks:**
- MCQ: "What is an LLM fundamentally trained to do?" (predict the next token)
- True/false: "An LLM looks answers up in a database." (false)
- Order: the generation loop steps.

**Key terms:** LLM, parameters, next-token prediction, autoregressive.

## B2. Tokens: `llm-fundamentals/beginner/tokens`
**Roadmap bite:** "The chunks of text an LLM reads and writes, often a word or part of a word. Usage and limits are counted in tokens."

**Explain:** Models read *tokens* rather than letters or whole words. A token is a chunk of text, often a whole word, part of a word, a space plus a word, or a symbol. As a rough rule, 1 token is about ¾ of an English word (around 4 characters). Pricing, speed and context limits are all counted in tokens.

**Cover:**
- Common words are 1 token; rare words split into several.
- Spaces and punctuation count.
- Numbers and code tokenize unevenly.
- Non-English text often needs more tokens.
- Why it matters: cost = tokens in + tokens out, and limits are counted in tokens.
- A token-to-cost example, with prices taken from `data/facts.ts`.

**Animation (`TokenStream`):** A sentence breaks apart into colored chips with token counts below. A second sentence (with an emoji and a long rare word) shows the uneven splits.

**Game: Token Ninja (`token-ninja`):**
- 8 phrases: plain English, a rare word, a number, code, an emoji, a non-English phrase, a URL and repeated words.
- The learner guesses the token count with a stepper or slider.
- On reveal, the real tokenizer's chips appear (live `lib/tokenizer.ts`) together with the true count.
- Score per phrase: exact = 1, within ±1 = ½ (within ±2 when the true count is ≥ 10). max = 8.
- After the rounds there is a free-play box where the learner types anything and sees the chips.

**Checks:**
- MCQ: about how many tokens is a 750-word English article? (about 1,000)
- MCQ: which costs more tokens, "hello" or "antidisestablishmentarianism"?
- True/false: "Every word is exactly one token."

**Key terms:** token, token count, input/output tokens.

## B3. Tokenization: `llm-fundamentals/beginner/tokenization`
**Roadmap bite:** "Splitting text into tokens from a fixed vocabulary and turning each one into a number the model can read."

**Explain:** A tokenizer splits text using a fixed vocabulary learned from data and then maps each token to an integer ID. The model only ever sees those numbers. Most modern tokenizers use **Byte-Pair Encoding (BPE)**: start from characters (bytes) and repeatedly merge the most frequent adjacent pair into a new vocabulary entry. Different models use different tokenizers, so the same text can produce a different number of tokens.

**Cover:**
- Text → tokens → IDs → model, and the reverse, decoding.
- Vocabulary size is in the tens to hundreds of thousands of tokens.
- BPE intuition: frequent pieces get their own token.
- Why "strawberry" letters are hidden from the model (this sets up I10).
- Tokenizers differ between models; Claude's tokenizer is not the same as GPT's.

**Animation (`BpeMerges`):**
- The word list "low lower lowest newer" starts as characters.
- The most frequent pair highlights and merges, step by step (l+o → lo, lo+w → low, e+r → er …).
- At the end the tokens turn into ID numbers.

**Game: Merge Master (`merge-master`):**
- A tiny corpus is shown as character sequences with pair-frequency counts visible.
- Each turn the learner picks a pair to merge, aiming to reach a target total token count in the fewest merges.
- Choosing the most frequent pair is optimal; choosing badly costs extra merges.
- 2 corpora (easy, then harder).
- Score: 3/2/1 points per corpus against par merges. max = 6.
- Logic: pure functions in `components/games/merge-master/bpe.ts`, with tests.

**Checks:**
- Order: text → tokens → token IDs → model.
- MCQ: what does BPE merge? (the most frequent adjacent pair)
- True/false: "All LLMs share one tokenizer."

**Key terms:** tokenizer, vocabulary, token ID, BPE, decoding.

## B4. Context window: `llm-fundamentals/beginner/context-window`
**Roadmap bite:** "The maximum number of tokens a model can consider at once: your instructions, any documents, and its reply."

**Explain:** The context window is the model's working memory: the maximum number of tokens it can consider at once. That budget covers your instructions, any documents, the chat history *and* the model's reply. Anything outside the window is invisible to the model. Larger windows cost more per request, and models can overlook details buried in the middle of a very long context.

**Cover:**
- What goes into the window: system prompt, conversation, documents, the reply.
- Chat apps feel like they "remember" because they resend the history each time.
- Older messages get truncated or summarised when the window fills up.
- Typical sizes (from `data/facts.ts`, "as of").
- Lost-in-the-middle.
- Bigger isn't free: cost and latency grow.

**Animation (`ContextSlide`):** A long chat scrolls up. A fixed-height "window" frame moves with it, and the messages that leave the frame fade to grey with a "the model can't see this" label.

**Game: Context Packer (`context-packer`):**
- A token budget bar, for example 8,000 illustrative tokens.
- Cards: system prompt (required), user question (required), reply reserve (required, adjustable), product docs A/B/C (each tagged with how relevant it is), chat history turns.
- The learner drags or taps cards into the window.
- Going over budget triggers truncation of the oldest content, animated.
- 3 scenarios, each with a goal (for example "answer a question about doc B with room for a 1,000-token reply").
- Score: per scenario, everything required included + no overflow + relevant docs chosen. Up to 3 points each. max = 9.

**Checks:**
- MCQ: what counts towards the context window? (all of it, including the reply)
- True/false: "The model remembers earlier conversations by itself."
- Scenario: what happens when the history exceeds the window?

**Key terms:** context window, truncation, chat history, lost-in-the-middle.

## B5. Hallucination: `llm-fundamentals/beginner/hallucination`
**Roadmap bite:** "When a model confidently states something false or made up. Validate anything important."

**Explain:** Because an LLM generates plausible-sounding text rather than looking facts up, it can confidently state things that are false, such as fake citations, wrong dates or functions that don't exist. This comes from how LLMs work; it is not a rare bug. Reduce it by grounding the model in real sources, asking for citations, letting it say "I don't know", and validating anything important.

**Cover:**
- Why it happens: the model learned likely patterns, not facts, and it has no built-in signal of its own uncertainty.
- Common forms: invented sources, invented APIs or parameters, wrong numbers, mixed-up people.
- Mitigations: retrieval/grounding (a preview of RAG), citations, lower temperature for factual tasks, validation, human review.
- Fluent text is not the same as true text.

**Animation (`FactCheckSweep`):** A confident answer types out. A "fact-check" scan line sweeps over it; the true parts tick green and the fabricated citation and number turn red, each with a short note.

**Game: Fact or Fabrication (`fact-or-fabrication`):**
- 6 short model answers on safe, checkable subjects (e.g. a Python stdlib function, a famous paper's year, a library parameter).
- Each answer has 1–2 fabricated claims, which the learner taps.
- On reveal, each fabricated claim gets an explanation of how to verify it.
- Score: +1 for each fabrication found, −½ for each true claim flagged (minimum 0). max = the number of fabrications.
- Content must be factually right about which parts are true.

**Checks:**
- MCQ: what is the best mitigation for factual questions about your company's documents? (grounding in the documents)
- True/false: "A confident tone means the answer is correct."

**Key terms:** hallucination, grounding, citation, validation.

## Beginner review (`llm-fundamentals/beginner`)
10 mixed questions covering B1–B5: MCQ, true/false and order. One should be a "count the tokens" guess, scored on a range.

---

# Intermediate: "How does it behave when I use it?"

## I6. Inference: `llm-fundamentals/intermediate/inference`
**Roadmap bite:** "Running a trained model to get an output, as opposed to training it."

**Explain:** *Training* is the expensive, one-off process of adjusting a model's weights using a huge dataset. *Inference* is running the finished, frozen model to get an output, which is what happens on every API call. Inference cost and latency grow with tokens. The input (prompt) is processed in parallel, but output tokens are generated one at a time, so long outputs are the slow part.

**Cover:**
- Pre-training → fine-tuning → inference.
- Weights are frozen at inference: the model doesn't learn from your chat.
- Prefill vs decode, explained simply.
- Time to first token vs total time.
- Streaming shows tokens as they are generated.
- Cost per input and output token (output usually costs more; see `data/facts.ts`).

**Animation (`TrainVsInfer`):**
- Left side, training: weight sliders jitter and a loss curve drops.
- Right side, inference: the weights are locked (padlock), the prompt flows in all at once, and output tokens drip out one by one with a timer.

**Game: Latency Race (`latency-race`):**
- 6 match-ups between two requests, e.g. "2,000-token prompt → 50-token answer" vs "50-token prompt → 1,000-token answer".
- The learner predicts which one finishes first, or which costs more.
- On reveal, a race animation runs using an illustrative timing model (prefill rate much faster than decode rate) along with a cost calculation.
- Score: 1 per correct prediction. max = 6.
- Logic: pure timing and cost functions with tests.

**Checks:**
- True/false: "The model learns from my conversation during inference."
- MCQ: which part of a request usually dominates latency? (output tokens)
- MCQ: what does streaming improve? (time to first visible token)

**Key terms:** training, inference, weights, latency, time to first token, streaming.

## I7. Embeddings: `llm-fundamentals/intermediate/embeddings`
**Roadmap bite:** "Vectors of numbers that capture meaning, so similar texts end up close together."

**Explain:** An embedding turns text into a list of numbers (a vector), so that meaning becomes geometry: texts with similar meaning land close together. Closeness is usually measured with cosine similarity. Embedding models are separate from chat models, and embeddings power semantic search, RAG, clustering, recommendations and duplicate detection.

**Cover:**
- A vector is a point in a space with many dimensions (hundreds to thousands); we squash it to 2D for intuition.
- Cosine similarity, intuitively, as the angle between arrows.
- Semantic vs keyword search ("car" finds "automobile").
- Vector arithmetic intuition (king − man + woman ≈ queen, which is a simplification).
- Embeddings inside LLMs vs embedding models for search.
- A preview of RAG.

**Animation (`EmbeddingSpace`):** Word cards float into a 2D plane and drift into clusters: animals, fruit, vehicles, programming languages. A query "kitten" drops in, and arrows to its nearest neighbours light up with similarity scores. Illustrative.

**Game: Embedding Galaxy (`embedding-galaxy`):**
- Round 1: place 6 words onto a map that already has labelled clusters. Score by distance to the true (illustrative) position.
- Round 2: given a query, pick the 3 nearest items from 8.
- Round 3: vector arithmetic. Pick the result of "Paris − France + Japan".
- Score: up to 3 points per round. max = 9.
- Data: hand-authored 2D coordinates in config, labelled illustrative and consistent with real semantic intuition.

**Checks:**
- MCQ: which pair has the highest cosine similarity? (candidate pairs)
- MCQ: what are embeddings mainly used for in apps? (semantic search / RAG)
- True/false: "Embeddings are 2-dimensional."

**Key terms:** embedding, vector, dimensions, cosine similarity, semantic search.

## I8. Temperature: `llm-fundamentals/intermediate/temperature`
**Roadmap bite:** "Controls randomness when choosing the next token. Low is focused and repeatable; high is more varied and creative."

**Explain:** At every step the model produces a probability for each possible next token. Temperature reshapes that distribution before a token is sampled. A low temperature sharpens it, so the top choice dominates (focused, repeatable). A high temperature flattens it, so unlikely tokens get a real chance (varied and creative, but riskier). Temperature 0 is close to always picking the most likely token, though outputs can still vary slightly in practice.

**Cover:**
- Logits → softmax → probabilities. Temperature divides the logits.
- When to use low temperature (extraction, classification, code, facts) vs higher (brainstorming, creative writing).
- High temperature increases odd outputs (links to B5).
- Typical ranges vary by provider (see `data/facts.ts`).

**Animation (`SoftmaxBars`):** Bars for the next token after "After a long day, the robot made itself a cup of" sharpen and flatten as an on-screen dial sweeps from 0 to 2.

**Game: Turn the Dial (`turn-the-dial`)**, ported from Pathfinder's `Temperature.tsx` with the `TEMPERATURE` config:
- Sliders for temperature and top-p, a "Sample ×10" button and 8 batches.
- Three tasks: deterministic; creative but sane (3+ different words and no odd ones possible); cause an oddity.
- In this lesson, the top-p slider starts locked at 1.0 ("unlocks in the next lesson").
- Score: 1 per task. max = 3.

**Checks:**
- Scenario MCQ: you are extracting invoice fields to JSON. Which temperature? (low)
- True/false: "Temperature changes what the model knows."

**Key terms:** logits, softmax, probability distribution, temperature, sampling.

## I9. Top-p: `llm-fundamentals/intermediate/top-p`
**Roadmap bite:** "Nucleus sampling: only choose from the smallest set of likely tokens whose probabilities add up to p."

**Explain:** Top-p (nucleus sampling) sorts the candidate tokens by probability and keeps only the smallest group at the top whose probabilities add up to *p*, then samples from that group. It cuts off the long tail of unlikely tokens while keeping variety among the plausible ones. Providers usually suggest tuning temperature *or* top-p, not both at once. Some APIs also offer top-k (keep the k most likely tokens).

**Cover:**
- How top-p adapts: when the model is confident, few tokens pass; when it's unsure, more pass.
- top-p vs top-k.
- Combining it with temperature, and what happens at p = 1.0.

**Animation (`NucleusCut`):** Sorted bars; a running-total line fills from left to right until it reaches p = 0.9; the tail bars grey out and fall away. Then p is lowered to 0.5 and the cut moves left.

**Game: Turn the Dial, top-p mode (`turn-the-dial-top-p`):**
- The same engine as I8 with both sliders unlocked and new tasks: "allow exactly 3 candidates", "remove every weird word but keep temperature at 1.5", "make it deterministic with top-p alone".
- Score: 1 per task. max = 3.

**Checks:**
- MCQ: with probabilities 0.5 / 0.3 / 0.15 / 0.05 and p = 0.8, how many tokens remain? (2)
- MCQ: top-p vs top-k: which adapts to the model's confidence? (top-p)

**Key terms:** top-p, nucleus sampling, top-k, long tail.

## I10. Model limitations: `llm-fundamentals/intermediate/model-limitations`
**Roadmap bite:** "LLMs have knowledge cut-offs and limited context, can slip on exact maths or logic, and can be inconsistent."

**Explain:**
- An LLM only knows what was in its training data, up to a **knowledge cut-off**.
- It sees only what fits in its context window.
- It can slip on exact arithmetic, counting letters and strict multi-step logic, partly because it sees tokens rather than characters.
- It can give different answers to the same question.

Good systems design around these limits: tools for maths and live data, retrieval for fresh or private knowledge, and validation for outputs.

**Cover:**
- Cut-off vs today's news.
- Private company data is unknown to the model.
- The letter-counting example (ties back to B3).
- Long multiplication.
- Inconsistency between runs, and asking the same question two ways.
- The fixes: tool calling (a preview of AI Agents), RAG, structured output plus validation, evaluation.

**Animation (`StrawberryTokens`):** "How many r's in strawberry?" is asked. The word appears as token chips (`str`, `aw`, `berry`) with the letters hidden inside them; the chips then crack open to reveal the r's the model couldn't directly see.

**Game: Limit or Not? (`limit-or-not`):**
- 10 task cards, sorted into three bins: "LLM alone is fine", "Give it a tool (calculator/code/API)" and "Give it fresh or private data (retrieval)".
- Examples: summarise this email; today's EUR/USD rate; 48,213 × 9,177; our refund policy; rewrite in a friendly tone.
- Each card has feedback.
- Score: 1 per correct card. max = 10.

**Checks:**
- MCQ: why might a model miscount letters? (it sees tokens)
- MCQ: what's the best fix for "what's in our Q3 policy doc?" (retrieval)

**Key terms:** knowledge cut-off, tool use, retrieval, inconsistency, validation.

## I11. Talking to LLM APIs: `llm-fundamentals/intermediate/llm-apis`
**Source:** the roadmap's tools list (OpenAI API, Anthropic API, Google API) and its summary: "learn the APIs of major providers. Don't focus on memorizing SDKs: understand the concepts."

**Explain:** The major providers expose a similar chat API. You send a model name, a list of messages with roles (system/developer instructions, user and assistant turns) and parameters such as the maximum number of output tokens and the temperature. You get back the generated text, a **stop/finish reason** (for example "finished naturally" or "hit the token limit") and **token usage**. The SDKs differ in shape, but the concepts are the same, so learn the concepts rather than the SDK.

**Cover:**
- Message roles and where the system prompt goes: OpenAI uses `instructions` or a system/developer message, Anthropic uses a top-level `system`, Gemini uses `systemInstruction`.
- APIs are stateless: you resend the history each time (ties to B4).
- `max_tokens` vs the context window.
- Finish reasons.
- Streaming.
- Usage counts, and cost = tokens × price.
- API keys belong on the server, never in the browser.
- Verify the exact field names against current docs and keep them in `data/facts.ts` or the game config with an "as of" date.

**Animation (`RequestRoundTrip`):** A request card (model, system, messages, max_tokens, temperature) flies to a "model" box. The reply streams back token by token, then a receipt slides out: input tokens, output tokens, finish reason, cost (illustrative).

**Game: API Playground missions (`api-playground`):** a simulated request builder with no network calls.
- Three tabs show the same request in the OpenAI, Anthropic and Google shapes side by side and update live.
- Missions: (1) add a system instruction; (2) get a reply cut off by the token limit (the canned response returns a length/max_tokens finish reason); (3) make the output repeatable (low temperature); (4) continue a conversation correctly by resending the history; (5) spot the security bug (an API key in client code).
- Canned responses are chosen from the request settings.
- Score: 1 per mission. max = 5.

**Checks:**
- True/false: "The API remembers my previous request."
- MCQ: the reply ended mid-sentence and the finish reason says it hit the length limit. What happened? (max_tokens was reached)
- MCQ: where should the API key live? (server-side environment variable)

**Key terms:** messages, roles, system prompt, max tokens, finish/stop reason, usage, streaming, stateless.

## Intermediate review (`llm-fundamentals/intermediate`)
10 mixed questions covering I6–I11. Include one top-p calculation and one "pick the temperature for this task" scenario.

---

# Advanced: "What's inside, and which one should I pick?"

## A12. Inside the Transformer (conceptual): `llm-fundamentals/advanced/transformer`
**Source:** the roadmap summary ("Understand the basic Transformer architecture conceptually") and the mentor line ("You don't need to build one on this path").

**Explain:**
1. Text becomes tokens.
2. Each token becomes an embedding, plus information about its position.
3. These vectors pass through a stack of identical layers. In each layer, **self-attention** lets every token look at every earlier token and decide which ones matter for it (in "The cat sat because it was tired", *it* attends strongly to *cat*). A small feed-forward network then refines each token's vector.
4. After the last layer, the model turns the final position's vector into probabilities for the next token.

You don't need to build this; understanding the flow explains context limits, cost and model behaviour.

**Cover:**
- Tokens → embeddings + positions → N layers (attention + feed-forward) → output probabilities.
- Attention as soft "look-up" weights.
- Multiple attention heads in short (different heads track different relationships).
- Causal masking: a token only sees earlier tokens, which is why generation runs left to right.
- Why long contexts are expensive: attention compares tokens with each other.
- "Parameters" are the learned numbers in these layers.

**Animation (`TransformerFlow`):** A pipeline diagram animates a sentence through it: token chips → embedding columns → a stack of layers, with attention lines pulsing between tokens → a probability bar chart for the next token.

**Game: Attention Beams + Build the Pipeline (`attention-beams`):**
- Port Pathfinder's `AttentionBeams.tsx` and its config: click a word to see what it attends to, then answer which word "it" or "they" refers to in several sentences.
- Then a round of ordering 5 pipeline stages.
- Score: attention rounds (1 each) + pipeline order (2). max = attention rounds + 2.

**Checks:**
- Order: the pipeline stages.
- MCQ: what does self-attention let a token do? (weigh other tokens' relevance)
- MCQ: why do longer contexts cost more compute? (attention compares tokens with each other)

**Key terms:** Transformer, self-attention, attention head, positional information, layer, causal mask.

## A13. Open models: `llm-fundamentals/advanced/open-models`
**Roadmap bite:** "Models whose weights you can download and run yourself (e.g. Llama, Mistral or Qwen), instead of only calling a hosted API."

**Explain:** With an open-weights model you can download the model and run it on your own machine, server or cloud account. That gives you control over data privacy, customisation (fine-tuning), cost at high volume and availability. In return you take on hosting, scaling and keeping it updated, and the largest hosted models often still lead on quality. Hosted APIs mean no infrastructure and top capability, but you pay per token and your data goes to a provider (under their data policy).

**Cover:**
- Open weights vs open source vs closed/hosted.
- Running locally (Ollama, LM Studio) vs serving at scale (vLLM). Names are examples only.
- Model sizes and quantisation, intuitively: smaller and quantised models fit on smaller hardware with some loss of quality.
- Licences vary, so check commercial terms.
- Hybrid setups are common.
- Model names go in `data/facts.ts` with "as of".

**Animation (`DataRoutes`):** Two paths from a "Company" box. Path A: request packets travel over the internet to a cloud API and back, with a per-token meter running. Path B: packets stay inside the company box, where a GPU icon processes them and an "ops" wrench icon blinks.

**Game: Host or Hosted? (`host-or-hosted`):**
- 6 scenario cards, e.g. a hospital with strict data residency; a weekend prototype; 50M requests a day of simple classification; an offline field device; a top-quality reasoning assistant for a startup; a team with no ops staff.
- The learner picks "Hosted API", "Self-hosted open model" or "Hybrid".
- Trade-off meters (privacy, cost at volume, ops effort, quality ceiling) animate for the choice, with an explanation.
- Score: 1 per best answer (½ for an acceptable alternative). max = 6.

**Checks:**
- MCQ: the main reason a regulated company self-hosts? (data control/privacy)
- True/false: "Open models are always cheaper."

**Key terms:** open weights, self-hosting, quantisation, fine-tuning, licence.

## A14. Multimodal models: `llm-fundamentals/advanced/multimodal`
**Roadmap bite:** "Models that take images, audio, speech or whole documents as input, not just text, e.g. reading a chart or transcribing a call."

**Explain:** Multimodal models accept more than text: images, audio and speech, PDFs and other documents, and some can produce images or audio as well. Non-text inputs are converted into tokens or embeddings that the model attends to alongside your text. An image, for example, is split into patches. So images and audio use up context and cost tokens too. Typical uses: reading charts and screenshots, pulling fields from invoices, transcribing and summarising calls, and answering questions about a whole PDF.

**Cover:**
- Input vs output modalities.
- How an image becomes tokens (patches), intuitively.
- Token cost of images (depends on resolution; see `data/facts.ts`).
- Speech-to-text vs native audio models.
- Limits: small text in images, counting objects, and hallucinating details that aren't there.

**Animation (`PatchTokens`):** A chart image is cut into a grid of patches. Each patch flies into the token stream and joins the text tokens of the question "What was Q3 revenue?", and the answer streams out.

**Game: Modality Match (`modality-match`):**
- 8 real tasks: transcribe a support call; read a handwritten form; summarise a 40-page PDF; describe a chart; generate a product image; caption a video clip; translate speech live; extract a table from a screenshot.
- For each, the learner picks the input modality and the output modality, and flags whether it needs a model that generates images or audio.
- Score: 1 per fully correct task. max = 8.

**Checks:**
- MCQ: why might a high-resolution image cost more? (more patches → more tokens)
- True/false: "Multimodal models can't hallucinate about images."

**Key terms:** multimodal, modality, vision, speech-to-text, image patches.

## A15. Model selection (capstone): `llm-fundamentals/advanced/model-selection`
**Roadmap bite:** "Choosing a model by quality, speed, cost, context length and privacy needs. The biggest model is rarely the right default."

**Explain:** Choose a model by what the task needs: quality, speed (latency), cost, context length, modality and privacy or deployment constraints. A good approach:
1. Prove the task works with a capable model.
2. Build a small evaluation set.
3. Try smaller and cheaper models against it.
4. Route easy requests to small, fast models and keep the big model for hard ones.

The biggest model is rarely the right default, and model rankings change often, so rely on your own evaluations rather than leaderboards alone.

**Cover:**
- Model tiers: large/frontier, mid, small/fast. Provider tier names go in `data/facts.ts` as examples.
- Reasoning-focused models trade latency for accuracy on hard problems.
- Context needs (ties to B4), multimodal needs (A14), privacy (A13).
- Routing and fallbacks.
- Re-evaluate when new models ship.
- This lesson brings together everything in the topic.

**Animation (`SelectionFunnel`):** A grid of model cards enters a funnel. Constraint filters (needs images, under 1s latency, data stays in the EU, budget) drop in one by one and cards fall out, leaving 2 finalists. Then an "evaluate" stamp picks one.

**Game: Model Matchmaker (`model-matchmaker`):**
- 6 scenario cards, each with requirement chips (quality need, latency, volume, budget, context, modality, privacy).
- The learner picks from 4 illustrative model archetypes (e.g. "Frontier hosted", "Fast small hosted", "Self-hosted open 8B", "Multimodal mid-tier") and optionally adds routing ("small first, escalate when unsure").
- Scoring: requirement fit, with a reason shown for each mismatch. Up to 2 points per scenario. max = 12.

**Checks:**
- Order: the selection process steps.
- MCQ: a high-volume, simple classification task with a tight budget? (small/fast model)
- MCQ: why not always use the best model? (cost and latency, and it's often unnecessary)

**Key terms:** model tier, latency, routing, evaluation set, trade-off.

## Advanced review (`llm-fundamentals/advanced`)
10 mixed questions covering A12–A15, with 2 capstone scenarios that pull from all levels (e.g. design choices for a support bot over company PDFs).

---

## `data/facts.ts` starter list (fill in during the phase that first needs each value; verify against current provider docs)
- Typical context window ranges (small, common, large), as of the date written.
- Example per-token price ranges for input and output (illustrative, with a link-out note).
- System prompt field per provider (OpenAI / Anthropic / Google), finish-reason values per provider.
- Example open-weights model families (Llama, Mistral, Qwen, Gemma …) and local runners.
- Rough rule: 1 token ≈ 4 characters ≈ ¾ of an English word.
