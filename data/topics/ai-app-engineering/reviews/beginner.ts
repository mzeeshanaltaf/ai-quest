/** The Beginner review (docs/curriculum/ai-app-engineering.md, "Beginner review"). */
import type { ReviewQuestion } from "../../../types";

export const BEGINNER_REVIEW: ReviewQuestion[] = [
  {
    id: "pipeline-order",
    lesson: "api-design",
    type: "order",
    question: "Put one request's journey through your API in order.",
    items: ["Authenticate the caller", "Authorize the action", "Validate the body", "Call the model", "Validate the output", "Respond"],
    why: "Identity first, so strangers learn nothing and cost nothing; the body before the paid call; and the output before anyone sees it.",
  },
  {
    id: "breaking-rename",
    lesson: "api-design",
    type: "mcq",
    question: "Which change to /v1/replies breaks apps already calling it?",
    options: [
      { text: "Adding an optional tone field to the request", why: "Old clients just don't send it." },
      { text: "Renaming reply to text in the response", why: "Right. Every client reading reply now finds nothing." },
      { text: "Adding a new endpoint", why: "Nobody calls it yet." },
    ],
    answer: 1,
  },
  {
    id: "mid-stream",
    lesson: "streaming-responses",
    type: "mcq",
    question: "The provider fails after half of a streamed reply is on screen. What do you send?",
    options: [
      { text: "A 500 status", why: "The 200 status has already gone." },
      { text: "An error event in the stream, and a retry button on screen", why: "Right. The stream is the only channel left." },
      { text: "Nothing, and let the connection drop", why: "The user can't tell a finished reply from a broken one." },
    ],
    answer: 1,
  },
  {
    id: "buffer",
    lesson: "streaming-responses",
    type: "true-false",
    question: "Each network chunk of an event stream holds exactly one whole event.",
    answer: false,
    why: "False. A chunk can end anywhere, so the client buffers until the blank line that ends an event.",
  },
  {
    id: "fault",
    lesson: "error-handling",
    type: "mcq",
    question: "Which of these is a 4xx, the caller's fault, rather than a 5xx?",
    options: [
      { text: "The model provider is overloaded", why: "That is on your side of the line: a 503." },
      { text: "The message is longer than the schema allows", why: "Right. Only the caller can fix it." },
      { text: "Your provider API key was revoked", why: "Your key is your problem: a 503, and an alert." },
    ],
    answer: 1,
  },
  {
    id: "retry-or-not",
    lesson: "error-handling",
    type: "true-false",
    question: "Retrying is worth it when your provider says the API key is invalid.",
    answer: false,
    why: "False. It will be invalid again. Stop, alert someone, and answer 503.",
  },
  {
    id: "edited-token",
    lesson: "authentication",
    type: "mcq",
    question: "Someone edits a token's payload to say role: admin. Which check catches it?",
    options: [
      { text: "The signature", why: "Right. It no longer matches the payload." },
      { text: "The expiry", why: "The time wasn't changed, so it still looks in date." },
      { text: "The request schema", why: "The token isn't part of the body." },
    ],
    answer: 0,
  },
  {
    id: "password",
    lesson: "authentication",
    type: "mcq",
    question: "How should a user's password be stored?",
    options: [
      { text: "Encrypted, so it can be sent back to them", why: "Then whoever holds the key has every password." },
      { text: "As a slow password hash", why: "Right. You can check it, and nobody can read it back." },
      { text: "In a signed cookie", why: "Passwords are never kept in the browser." },
    ],
    answer: 1,
  },
  {
    id: "other-tenant",
    lesson: "authorization",
    type: "mcq",
    question: "A bookshop's agent changes a conversation ID in the URL and reaches one of Acme's. What should the API answer?",
    options: [
      { text: "200, since they are signed in", why: "Signed in doesn't mean allowed, and not for another tenant." },
      { text: "403, forbidden", why: "That confirms the conversation exists." },
      { text: "404, not found", why: "Right. It doesn't exist as far as this caller is concerned." },
    ],
    answer: 2,
  },
  {
    id: "frontend-check",
    lesson: "authorization",
    type: "true-false",
    question: "Hiding a button in the frontend is enough to stop a viewer changing settings.",
    answer: false,
    why: "False. The request can be sent without the button. The API must check it.",
  },
];
