export type Choice = "hosted" | "self" | "hybrid";

export type MeterId = "control" | "cost" | "ops" | "quality";

export const METERS: { id: MeterId; label: string }[] = [
  { id: "control", label: "Control over your data" },
  { id: "cost", label: "Cost at high volume" },
  { id: "ops", label: "Work to run it" },
  { id: "quality", label: "Quality ceiling" },
];

/** Meter levels from 1 to 5. Illustrative: they show direction, not measurements. */
export const CHOICES: { id: Choice; label: string; hint: string; meters: Record<MeterId, number> }[] = [
  {
    id: "hosted",
    label: "Hosted API",
    hint: "Call a provider and pay per token",
    meters: { control: 2, cost: 4, ops: 1, quality: 5 },
  },
  {
    id: "self",
    label: "Self-hosted open model",
    hint: "Download the weights and run them",
    meters: { control: 5, cost: 2, ops: 5, quality: 3 },
  },
  {
    id: "hybrid",
    label: "Hybrid",
    hint: "Your own model for some requests, an API for others",
    meters: { control: 4, cost: 3, ops: 4, quality: 5 },
  },
];

export interface Scenario {
  id: string;
  title: string;
  story: string;
  best: Choice;
  /** A defensible second choice, worth half a point. */
  also?: Choice;
  why: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "hospital",
    title: "Hospital records",
    story: "A hospital wants summaries of patient notes. The law says the records may not leave its own servers.",
    best: "self",
    also: "hybrid",
    why: "Data that may not leave rules out sending it to a provider. A hybrid can work only if patient data never takes the hosted route, which is one more thing to get wrong.",
  },
  {
    id: "prototype",
    title: "Weekend prototype",
    story: "You have two days to find out whether an idea works. Nobody's private data is involved and there will be a handful of users.",
    best: "hosted",
    why: "An API key gets you a strong model in minutes. Buying or renting hardware for a test that may be thrown away makes little sense.",
  },
  {
    id: "classify",
    title: "Fifty million a day",
    story: "50 million messages a day need one of five labels. Most are obvious; a small share are unclear and matter a lot.",
    best: "hybrid",
    also: "self",
    why: "At this volume a small model of your own can label the easy bulk cheaply, and the unclear cases can go to a stronger hosted model. All on your own hardware is reasonable too, with less help on the hard ones.",
  },
  {
    id: "field",
    title: "Device in the field",
    story: "An inspection tablet has to answer questions down a mine, where there is no network at all.",
    best: "self",
    why: "With no network there is no API. A small open model has to run on the device itself.",
  },
  {
    id: "reasoning",
    title: "Top-quality assistant",
    story: "A small startup sells an assistant for hard analysis problems. Customers judge it on the quality of its answers.",
    best: "hosted",
    also: "hybrid",
    why: "The strongest models are usually hosted ones, and a small team gets them without running anything. Adding your own model for minor tasks can come later.",
  },
  {
    id: "no-ops",
    title: "Nobody to run it",
    story: "A five-person marketing team wants drafting help. Nobody there looks after servers.",
    best: "hosted",
    why: "A self-hosted model needs someone to set it up, update it and fix it. Without that person, use an API.",
  },
];
