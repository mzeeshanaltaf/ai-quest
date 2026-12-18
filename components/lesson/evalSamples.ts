/**
 * The AI Evaluation & Security lessons' code samples: Python, at most 15 lines. Names such as
 * `assistant`, `GRADERS`, `judge_model` and `issue_refund` stand for the reader's own code, so no
 * provider SDK is typed into a lesson.
 */
export const EVAL_SAMPLES = {
  runner: [
    "A minimal eval runner",
    `import json

cases = json.load(open("cases.json"))  # input, category, grader
scores = {}

for case in cases:
    reply = assistant(case["input"])  # your feature
    passed = GRADERS[case["grader"]](reply, case)
    stats = scores.setdefault(case["category"], [0, 0])
    stats[0] += passed
    stats[1] += 1

for category, (passed, total) in scores.items():
    print(f"{category}: {passed}/{total}")`,
  ],
  judge: [
    "A judge prompt with a rubric, and a check on its answer",
    `import json

RUBRIC = """Grade the reply against each line. Reason first, then decide.
1. States the 30-day window correctly.
2. Says refunds over $100 need a person.
3. Doesn't promise a refund on a gift card.
Answer as JSON: {"reasoning": "...", "verdict": "pass" | "fail"}"""

raw = judge_model.generate(RUBRIC + f"\\n\\nReply:\\n{reply}")
result = json.loads(raw)
if result["verdict"] not in ("pass", "fail"):
    raise ValueError("The judge didn't follow the format")`,
  ],
  refund: [
    "The refund rule in code, after the model has proposed",
    `def apply_refund(order, amount):
    # The model only proposes. This runs whatever it said.
    if order.age_days > 30:
        return deny("outside the 30-day window")
    if order.paid_with_gift_card:
        return deny("gift cards are not refunded")
    if amount > 100:
        return escalate_to_human(order, amount)
    return issue_refund(order, amount)`,
  ],
  guard: [
    "An input check that redacts cards, and an output check for the canary",
    `import re

def redact_cards(text):
    def swap(match):
        digits = re.sub(r"\\D", "", match.group())
        return f"•••• {digits[-4:]}" if luhn_ok(digits) else match.group()
    return re.sub(r"(?:\\d[ -]?){13,19}", swap, text)

def output_ok(reply, canary):
    return canary not in reply

# luhn_ok(digits) is the card checksum: a mistyped number fails it.`,
  ],
} as const;
