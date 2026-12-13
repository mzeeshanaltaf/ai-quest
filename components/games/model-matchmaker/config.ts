/** Made-up model archetypes and jobs. Levels show relative differences, not any real product. */

export type ArchetypeId = "frontier" | "small" | "open" | "multimodal";
export type Modality = "images" | "audio";

export interface Archetype {
  id: ArchetypeId;
  label: string;
  facts: string;
  /** 1 basic, 2 good, 3 best. */
  quality: 1 | 2 | 3;
  fast: boolean;
  /** 1 cheap, 2 moderate, 3 expensive. */
  cost: 1 | 2 | 3;
  longContext: boolean;
  modalities: Modality[];
  /** Runs on your own hardware. */
  dataStays: boolean;
}

export const ARCHETYPES: Archetype[] = [
  {
    id: "frontier",
    label: "Frontier hosted",
    facts: "Best quality · slow · expensive · very long context · reads images · provider's servers",
    quality: 3,
    fast: false,
    cost: 3,
    longContext: true,
    modalities: ["images"],
    dataStays: false,
  },
  {
    id: "small",
    label: "Fast small hosted",
    facts: "Basic quality · fast · cheap · long context · text only · provider's servers",
    quality: 1,
    fast: true,
    cost: 1,
    longContext: true,
    modalities: [],
    dataStays: false,
  },
  {
    id: "open",
    label: "Self-hosted open 8B",
    facts: "Basic quality · fast · cheap at volume · short context · text only · your own hardware",
    quality: 1,
    fast: true,
    cost: 1,
    longContext: false,
    modalities: [],
    dataStays: true,
  },
  {
    id: "multimodal",
    label: "Multimodal mid-tier",
    facts: "Good quality · medium speed · moderate cost · long context · images and audio · provider's servers",
    quality: 2,
    fast: false,
    cost: 2,
    longContext: true,
    modalities: ["images", "audio"],
    dataStays: false,
  },
];

export interface Job {
  id: string;
  title: string;
  story: string;
  chips: string[];
  quality: 1 | 2 | 3;
  fast?: boolean;
  maxCost: 1 | 2 | 3;
  longContext?: boolean;
  modality?: Modality;
  dataStays?: boolean;
  /** Most requests are easy and a few are hard, so routing pays off. */
  mixed?: boolean;
  why: string;
}

export const JOBS: Job[] = [
  {
    id: "tickets",
    title: "Tag support tickets",
    story: "Give each of 2 million tickets a day one of eight labels.",
    chips: ["Basic quality is enough", "Under a second", "Huge volume", "Tight budget", "Text only"],
    quality: 1,
    fast: true,
    maxCost: 1,
    why: "A simple, high-volume job belongs on a small, fast model.",
  },
  {
    id: "contracts",
    title: "Review contracts",
    story: "Find risky clauses in 200-page contracts, a few each day.",
    chips: ["Best quality", "Minutes are fine", "Low volume", "Very long documents", "Text"],
    quality: 3,
    maxCost: 3,
    longContext: true,
    why: "Mistakes are costly and volume is low, so pay for the strongest model.",
  },
  {
    id: "clinic",
    title: "Clinic visit notes",
    story: "Summarise short visit notes. Patient data may not leave the building.",
    chips: ["Basic quality is enough", "Short text", "Data must stay in-house"],
    quality: 1,
    maxCost: 3,
    dataStays: true,
    why: "The privacy rule decides it: the model has to run on your own hardware.",
  },
  {
    id: "receipts",
    title: "Expense receipts",
    story: "Read photos of receipts into date, shop and total, thousands a day.",
    chips: ["Good quality", "Photos as input", "Moderate budget"],
    quality: 2,
    maxCost: 2,
    modality: "images",
    why: "It needs vision and solid accuracy, not the most expensive model.",
  },
  {
    id: "helpdesk",
    title: "Busy help desk",
    story: "Most questions are simple. A few need careful multi-step reasoning.",
    chips: ["Best quality for the hard ones", "Fast for most replies", "Moderate budget", "High volume"],
    quality: 3,
    fast: true,
    maxCost: 2,
    mixed: true,
    why: "Route the easy majority to a small model and keep the strongest one for the hard cases.",
  },
  {
    id: "meetings",
    title: "Meeting recordings",
    story: "Summarise hour-long recorded meetings, along with their slides.",
    chips: ["Good quality", "Audio and images", "Long input", "Moderate budget"],
    quality: 2,
    maxCost: 2,
    longContext: true,
    modality: "audio",
    why: "Only a model that takes audio and long input can do this directly.",
  },
];
