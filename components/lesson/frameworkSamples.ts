/**
 * The code in lessons A12–A15, built from the names in `FACTS.frameworks` and `FACTS.mcp`, so an
 * API that is renamed is changed in one place. Each sample is at most 15 lines.
 */
import { FACTS } from "@/data/facts";

const { langgraph: lg, openaiAgentsSdk: sdk } = FACTS.frameworks;
const { python: mcp } = FACTS.mcp;

export const GRAPH_SAMPLE = `${lg.graphImport}
${lg.checkpointerImport}

builder = ${lg.graphClass}(State)          # State: a typed dict
builder.${lg.addNode}("agent", call_model)
builder.${lg.addNode}("tools", run_tools)
builder.${lg.addEdge}(START, "agent")
builder.${lg.addConditionalEdges}("agent", next_step, ["tools", END])
builder.${lg.addEdge}("tools", "agent")

graph = builder.compile(checkpointer=${lg.checkpointer}())
graph.invoke(inputs, ${lg.thread})`;

export const STATE_SAMPLE = `class State(TypedDict):
    # The reducer says how updates combine: new messages are appended.
    messages: Annotated[list, add_messages]
    # No reducer: a new value replaces the old one.
    order_id: str`;

export const INTERRUPT_SAMPLE = `${lg.interruptImport}

def approve(state):
    answer = ${lg.interrupt}({"call": state["pending"]})   # pauses here
    return {"approved": answer == "yes"}

# Later, on the same thread:
graph.invoke(${lg.resume.replace("...", '"yes"')}, config)`;

export const AGENTS_SAMPLE = `${sdk.importLine}
${sdk.toolImport}

${sdk.toolDecorator}
def get_order(order_id: str) -> str:
    """Look up one order by its ID, like A-10234."""
    return orders.lookup(order_id)

billing = ${sdk.agentClass}(name="Billing", ${sdk.handoffDescription}="Payments and charges.",
                instructions="Sort out payment problems.", tools=[get_order])
triage = ${sdk.agentClass}(name="Triage", instructions="Route the request.", ${sdk.handoffs}=[billing])

result = ${sdk.runSync}(triage, "I was charged twice.")
print(result.${sdk.finalOutput})`;

export const GUARDRAIL_SAMPLE = `from agents import Agent, ${sdk.guardrailResult}
${sdk.guardrailImport}

${sdk.inputGuardrail}(${sdk.blockFirst})   # finish before the agent starts
def no_card_numbers(ctx, agent, input):
    found = CARD.search(str(input)) is not None
    return ${sdk.guardrailResult}(output_info=None, ${sdk.tripwire}=found)

triage = Agent(name="Triage", input_guardrails=[no_card_numbers])`;

export const SERVER_SAMPLE = `${mcp.importLine}

mcp = ${mcp.serverClass}("acme-ops")

${mcp.tool}
def check_stock(sku: str) -> str:
    """Units in stock for a product code, like TR-2."""
    return stock_report(sku)

if __name__ == "__main__":
    ${mcp.run}`;

export const PRIMITIVES_SAMPLE = `${mcp.tool}                                  # the model calls it
def issue_refund(order_id: str, amount: float) -> str:
    """Pay money back on an order."""
    return payments.refund(order_id, amount)

${mcp.resource}("acme://policies/returns")   # the app reads it
def returns_policy() -> str:
    return load_policy("returns")

${mcp.prompt}                                # the user picks it
def draft_reply(tone: str) -> str:
    return f"Draft a {tone} reply to this complaint."`;
