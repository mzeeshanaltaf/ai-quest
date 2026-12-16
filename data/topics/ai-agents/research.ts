/**
 * What the capstone's research agent works on (lesson A16): Acme's own documents (support tickets and
 * one product note) and the product team's six questions. Import it only from lazily loaded code.
 */
import type { ResearchData, ResearchQuestion, Source } from "@/lib/agents/research";
import { WEB_PAGES } from "./web";
import { WORLD } from "./world";

const WEIGHT_FINDINGS: Record<string, Source["findings"]> = {
  "T-301": [{ id: "complaints", claim: "Customers say the Trailhead 2 is too heavy for bikepacking.", span: "too heavy for bikepacking" }],
  "T-304": [{ id: "complaints", claim: "Customers say the Trailhead 2 is too heavy for bikepacking.", span: "too heavy for bikepacking" }],
  "T-307": [{ id: "our-weight", claim: "The Trailhead 2 weighs 2.1 kg.", span: "At 2.1 kg" }],
  "T-311": [{ id: "complaints", claim: "Customers say the Trailhead 2 is too heavy for bikepacking.", span: "too heavy for it" }],
};

/** Each support ticket is one document. */
const TICKET_DOCS: readonly Source[] = WORLD.tickets.map((ticket) => ({
  url: ticket.id,
  title: `Support ticket ${ticket.id}`,
  date: ticket.date,
  text: ticket.text,
  findings: WEIGHT_FINDINGS[ticket.id]?.map((f) => ({ ...f, span: ticket.text.includes(f.span) ? f.span : ticket.text })),
}));

export const RESEARCH_DATA: ResearchData = { web: WEB_PAGES, docs: TICKET_DOCS };

export const RESEARCH_QUESTIONS: readonly ResearchQuestion[] = [
  {
    id: "customers",
    text: "What do our own customers say about the weight of the Trailhead 2?",
    audience: "asker",
    subs: [{ id: "tickets", text: "Trailhead 2 too heavy for bikepacking", source: "docs", needs: ["complaints"] }],
    vague: ["our side of things"],
  },
  {
    id: "demand",
    text: "How fast is demand for ultralight tents growing?",
    audience: "asker",
    subs: [{ id: "demand", text: "ultralight tent demand growth", source: "web", needs: ["demand-2026", "demand-2021"] }],
    vague: ["the market"],
  },
  {
    id: "buyers",
    text: "What are tent buyers asking for this year?",
    audience: "asker",
    subs: [{ id: "buyers", text: "what tent buyers ask for in 2026", source: "web", needs: ["buyers"] }],
    vague: ["the market"],
  },
  {
    id: "typical",
    text: "How much does a typical ultralight two-person tent weigh?",
    audience: "asker",
    subs: [{ id: "typical", text: "typical weight of an ultralight two-person tent", source: "web", needs: ["typical"] }],
    vague: ["the competition"],
  },
  {
    id: "add-tent",
    text: "Should we add an ultralight tent next to the Trailhead 2?",
    audience: "asker",
    subs: [
      { id: "demand", text: "ultralight tent sales growth", source: "web", needs: ["demand-2026"] },
      { id: "buyers", text: "what tent buyers ask for in 2026", source: "web", needs: ["buyers"] },
      { id: "tickets", text: "Trailhead 2 too heavy for bikepacking", source: "docs", needs: ["complaints"] },
    ],
    vague: ["the market", "the competition", "our side of things"],
    overreach: "An ultralight tent would double our tent sales.",
  },
  {
    id: "team-brief",
    text: "Brief the whole team: what competing ultralight tents weigh, what ours weighs, and what competitors launch next.",
    audience: "team",
    subs: [
      {
        id: "launches",
        text: "new ultralight tent launches compared",
        source: "web",
        needs: ["competitors"],
        open: "what competitors plan to launch next",
      },
      { id: "ours", text: "Trailhead 2 kg to carry", source: "docs", needs: ["our-weight"] },
    ],
    vague: ["the competition", "our side of things"],
  },
];

export const researchQuestion = (id: string) => RESEARCH_QUESTIONS.find((q) => q.id === id)!;
