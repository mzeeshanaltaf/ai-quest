export type Input = "text" | "image" | "audio" | "video" | "document";
export type Output = "text" | "image" | "audio";

export const INPUTS: { id: Input; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "image", label: "Image" },
  { id: "audio", label: "Audio" },
  { id: "video", label: "Video" },
  { id: "document", label: "Document" },
];

export const OUTPUTS: { id: Output; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "image", label: "Image" },
  { id: "audio", label: "Audio" },
];

export interface Task {
  id: string;
  text: string;
  input: Input;
  /** Another input that is also a fair answer. */
  alsoInput?: Input;
  output: Output;
  why: string;
}

export const TASKS: Task[] = [
  {
    id: "transcribe",
    text: "Transcribe a recorded support call",
    input: "audio",
    output: "text",
    why: "Speech goes in and words come out. A speech-to-text model or an audio-capable model does it.",
  },
  {
    id: "form",
    text: "Read a photo of a handwritten form",
    input: "image",
    alsoInput: "document",
    output: "text",
    why: "A photo is pixels, so it needs vision. Handwriting is harder than print: check what comes out.",
  },
  {
    id: "pdf",
    text: "Summarise a 40-page PDF",
    input: "document",
    output: "text",
    why: "The model reads the document, often both its text and how the pages look, and writes a summary.",
  },
  {
    id: "chart",
    text: "Describe what a chart shows",
    input: "image",
    output: "text",
    why: "Vision in, words out. Ask it to quote the numbers it used, because it can misread them.",
  },
  {
    id: "product",
    text: "Make a product picture from a written description",
    input: "text",
    output: "image",
    why: "Reading images and making them are different abilities. This needs an image-generating model.",
  },
  {
    id: "video",
    text: "Write a caption for a short video clip",
    input: "video",
    output: "text",
    why: "Some models take video directly; otherwise an app sends sampled frames as images.",
  },
  {
    id: "translate",
    text: "Translate speech live and say it aloud in another language",
    input: "audio",
    output: "audio",
    why: "Speech goes in and speech comes out, so it needs audio generation (one model, or a chain of three).",
  },
  {
    id: "table",
    text: "Turn a table in a screenshot into rows of data",
    input: "image",
    output: "text",
    why: "A screenshot is an image. The rows come back as text, such as CSV or JSON, which your code should validate.",
  },
];
