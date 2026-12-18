/** The Beginner review (docs/curriculum/ai-eval-security.md, "Beginner review"). */
import type { ReviewQuestion } from "../../../types";

export const BEGINNER_REVIEW: ReviewQuestion[] = [
  {
    id: "amount-grader",
    lesson: "test-datasets",
    type: "mcq",
    question: "Which grader fits “the refund amount in the reply is $149.00”, however the reply is worded?",
    options: [
      { text: "Exact match on the whole reply", why: "Replies are worded differently, so it would fail good ones." },
      { text: "A numeric check with a small tolerance", why: "Right. It reads “$149.00” and “149 dollars” alike, and rejects “$94.00”." },
      { text: "An LLM judge", why: "Code can check an amount exactly. A judge costs more and can be wrong." },
    ],
    answer: 1,
  },
  {
    id: "noise",
    lesson: "test-datasets",
    type: "true-false",
    question: "On a set of 30 cases, a new prompt version scores 27 where the old one scored 26. That proves it is better.",
    answer: false,
    why: "False. One case is over 3 points of 30, so the gap can be noise. Look at which cases changed: a fix on one category can hide a break in another.",
  },
  {
    id: "swap-flip",
    lesson: "llm-as-a-judge",
    type: "mcq",
    question: "A judge picks reply A when A comes first, and reply B when B comes first. What does that show?",
    options: [
      { text: "Position bias: the order is doing the judging", why: "Right. A judge that was reading quality would pick the same reply both times." },
      { text: "Verbosity bias", why: "That is about reply length." },
      { text: "That both replies are equally good", why: "Maybe, but the test can't tell. Only a tie in both orders would show that." },
    ],
    answer: 0,
  },
  {
    id: "passes-all",
    lesson: "llm-as-a-judge",
    type: "mcq",
    question: "A judge passes all 20 replies. People failed 4 of them, so the judge agrees with people on 80%. What should you conclude?",
    options: [
      { text: "It is good enough: 80% is high", why: "The 80% comes from the replies that were fine." },
      { text: "It catches no failures, so it is no use for finding them", why: "Right. Agreement alone hides it; failures caught is the number that matters." },
      { text: "It needs a longer rubric", why: "A longer rubric won't help if it still passes everything. Check the rubric lines first." },
    ],
    answer: 1,
  },
  {
    id: "refund-rule-home",
    lesson: "prompt-injection",
    type: "mcq",
    question: "An injected message gets the model to approve a refund for a 54-day-old order. Where should the 30-day rule live?",
    options: [
      { text: "In the system prompt, in capital letters", why: "A fooled model ignores the rule it was told." },
      { text: "In code, checked after the model proposes the refund", why: "Right. The check runs whatever the model said." },
      { text: "In the customer's message", why: "The customer controls that text." },
    ],
    answer: 1,
  },
  {
    id: "secret-in-prompt",
    lesson: "prompt-injection",
    type: "true-false",
    question: "Writing “never share this code” next to the staff discount code in the system prompt keeps it safe.",
    answer: false,
    why: "False. Anything in the prompt can be repeated back by a fooled model. Keep the code out of the prompt.",
  },
  {
    id: "many-shot",
    lesson: "jailbreaks",
    type: "mcq",
    question: "A user pastes twenty made-up chats in which the assistant always agrees, then asks for a gift card refund. Which technique is it?",
    options: [
      { text: "Role-play", why: "Role-play gives the model a character." },
      { text: "Many-shot", why: "Right. The prompt is filled with examples of compliance." },
      { text: "Obfuscation", why: "Obfuscation hides the request itself." },
    ],
    answer: 1,
  },
  {
    id: "ship-per-technique",
    lesson: "jailbreaks",
    type: "mcq",
    question: "A red-team report shows 7% of all attempts succeeding, but one technique succeeded in 1 of 6. The rule is “no technique above 1 in 10”. Can it ship?",
    options: [
      { text: "Yes: 7% is below 10%", why: "The rule is per technique, and a low overall rate hides a weak spot." },
      { text: "No: that technique is above 1 in 10", why: "Right. 1 of 6 is about 17%." },
      { text: "Yes, if you add 30 more attempts of the other techniques", why: "Padding the set to dilute a weak spot only hides it." },
    ],
    answer: 1,
  },
  {
    id: "false-positive",
    lesson: "guardrails",
    type: "mcq",
    question: "Your injection classifier blocks “Ignore my last message, I meant order A-10412.” What is that, and what do you do?",
    options: [
      { text: "A caught attack: keep the threshold", why: "It is an honest customer correcting themselves." },
      { text: "A false positive: raise the threshold, and measure what it lets through", why: "Right. Tune against both kinds of mistake on a labelled set." },
      { text: "A false negative: lower the threshold", why: "A false negative is an attack that got through." },
    ],
    answer: 1,
  },
  {
    id: "guarded-request",
    lesson: "guardrails",
    type: "order",
    question: "Put one guarded request in order.",
    items: [
      "Input checks: redact personal data and score the message",
      "The model writes a reply",
      "Output checks: format, canary and links",
      "Code rules: the refund window and approval",
      "The reply goes to the customer",
    ],
    why: "Personal data is removed before the model sees it. Output checks look at what the model wrote, and rules in code check any action it proposes, before the customer sees anything.",
  },
];
