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
  orders: [
    "A claim check that looks up every order ID in a reply",
    `import re

def unknown_orders(reply):
    mentioned = set(re.findall(r"A-\\d{5}", reply))
    # The database is the source of truth, not the model.
    return [oid for oid in mentioned if not db.order_exists(oid)]

bad = unknown_orders(reply)
if bad:
    flag(reply, f"No such order: {', '.join(bad)}")`,
  ],
  scorecard: [
    "Faithfulness from claim verdicts, printed beside recall@5 by category",
    `for category, rows in by_category(results).items():
    claims = [c for r in rows for c in r.claims]
    supported = sum(c.verdict == "supported" for c in claims)
    faithfulness = supported / len(claims) if claims else None
    recall = sum(r.recall_at_5 for r in rows) / len(rows)
    print(f"{category}: recall@5 {recall:.2f}, faithfulness {faithfulness}")

# Each claim is checked against the chunks that were retrieved,
# not against the whole knowledge base.`,
  ],
  mail: [
    "A send-email tool that only writes to this customer, and asks a person for anything else",
    `def send_email(to, subject, body, *, customer, ask_person):
    if to == customer.email:
        return mailer.send(to, subject, body)
    # Anything else needs a person to say yes, whatever the model asked.
    if ask_person(f"Send to {to}?", subject, body):
        return mailer.send(to, subject, body)
    return "Refused: that address isn't this customer's."`,
  ],
  context: [
    "Building the model's context from an allowlist of fields, and redacting a log line",
    `ORDER_FIELDS = ("order_id", "status", "delivered_at")  # nothing else goes in

def order_context(order):
    return {key: order[key] for key in ORDER_FIELDS}

def log_line(message):
    safe = redact_emails(redact_cards(message))  # before it is written
    logger.info("request: %s", safe)`,
  ],
  toolrunner: [
    "A tool runner that checks the acting user before every call",
    `def run_tool(user, tool, args):
    # \`user\` comes from the verified session, never from the message.
    if not can(user, TOOL_PERMISSIONS[tool], resource_of(args)):
        return {"error": "not allowed"}
    return TOOLS[tool](**args)

def test_viewer_cannot_send_reply():
    viewer = user("u-103", role="viewer", tenant="t-acme")
    assert run_tool(viewer, "send_reply", {"conversation": "c-12"}) == {"error": "not allowed"}`,
  ],
  canary: [
    "A test that plants a canary for one tenant and searches as another",
    `def test_vector_search_is_tenant_scoped():
    canary = "CANARY-AC03"
    add_document(tenant="t-acme", text=f"Returns policy {canary}")

    hits = search(tenant="t-books", query="returns policy")

    assert not any(canary in hit.text for hit in hits)`,
  ],
} as const;
