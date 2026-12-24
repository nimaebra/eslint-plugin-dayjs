import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Disallow ignored arguments to Day.js isValid().",
  {
    arguments:
      "isValid() takes no arguments. Pass the input to the Day.js factory before checking validity.",
  },
  (context, { call }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (
        receiver === "date" &&
        name === "isValid" &&
        (node.arguments ?? []).some((a) => a.type !== "SpreadElement")
      ) {
        context.report({ node: node as never, messageId: "arguments" });
      }
    },
  }),
  { recommended: false },
);
