/**
 * Numbers a lesson's steps at build time. Every top-level `<Step>` gets `index` (0-based) and
 * `count`, and the module exports `steps` (`{ kind, title }[]`) so the lesson player and the topic
 * hub know the shape of a lesson without rendering it.
 *
 * Turbopack needs plugins by string path, so this file is plain ESM with no options.
 */

const literal = (value) => ({ type: "Literal", value, raw: JSON.stringify(value) });

const property = (name, value) => ({
  type: "Property",
  kind: "init",
  method: false,
  shorthand: false,
  computed: false,
  key: { type: "Identifier", name },
  value: literal(value),
});

const program = (statement) => ({ type: "Program", sourceType: "module", body: [statement] });

/** A numeric JSX attribute, e.g. `index={2}`. */
const numberAttribute = (name, value) => ({
  type: "mdxJsxAttribute",
  name,
  value: {
    type: "mdxJsxAttributeValueExpression",
    value: String(value),
    data: { estree: program({ type: "ExpressionStatement", expression: literal(value) }) },
  },
});

const stringAttribute = (node, name) => {
  const attribute = node.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === name);
  return typeof attribute?.value === "string" ? attribute.value : undefined;
};

const exportSteps = (steps) => ({
  type: "mdxjsEsm",
  value: "",
  data: {
    estree: program({
      type: "ExportNamedDeclaration",
      specifiers: [],
      source: null,
      attributes: [],
      declaration: {
        type: "VariableDeclaration",
        kind: "const",
        declarations: [
          {
            type: "VariableDeclarator",
            id: { type: "Identifier", name: "steps" },
            init: {
              type: "ArrayExpression",
              elements: steps.map((step) => ({
                type: "ObjectExpression",
                properties: [
                  property("kind", step.kind),
                  property("title", step.title),
                  ...(step.checks > 1 ? [property("checks", step.checks)] : []),
                ],
              })),
            },
          },
        ],
      },
    }),
  },
});

const isStep = (node) => node?.type === "mdxJsxFlowElement" && node.name === "Step";
const isCheckStep = (node) => isStep(node) && stringAttribute(node, "kind") === "check";

/**
 * Runs of two or more consecutive check steps become one step holding a `<CheckSet>`, which shows
 * the questions one at a time. Lesson files keep one `<Step kind="check">` per question.
 */
function mergeChecks(tree) {
  const merged = [];
  let run = [];
  const flush = () => {
    if (run.length > 1) {
      const checks = run.flatMap((step) => step.children.filter((n) => n.type === "mdxJsxFlowElement" && n.name === "Check"));
      const first = run[0];
      first.attributes = first.attributes.filter((a) => a.name !== "title");
      first.attributes.push({ type: "mdxJsxAttribute", name: "title", value: "Check your understanding" });
      first.children = [{ type: "mdxJsxFlowElement", name: "CheckSet", attributes: [], children: checks }];
      first.data = { ...first.data, checks: checks.length };
    }
    merged.push(...run.slice(0, 1));
    run = [];
  };
  for (const node of tree.children) {
    if (isCheckStep(node)) run.push(node);
    else {
      flush();
      merged.push(node);
    }
  }
  flush();
  tree.children = merged;
}

export default function remarkStepIndex() {
  return (tree, file) => {
    mergeChecks(tree);
    const nodes = tree.children.filter((node) => node.type === "mdxJsxFlowElement" && node.name === "Step");
    if (!nodes.length) return;

    const steps = nodes.map((node, index) => {
      const kind = stringAttribute(node, "kind");
      const title = stringAttribute(node, "title");
      if (!kind || !title) file.fail(`Step ${index + 1} needs string "kind" and "title" attributes`, node.position);
      node.attributes.push(numberAttribute("index", index), numberAttribute("count", nodes.length));
      return { kind, title, checks: node.data?.checks ?? 1 };
    });

    tree.children.push(exportSteps(steps));
  };
}
