import createRule from "../analyze";
import type { AnyNode } from "../types";
import { brackets } from "../units";

export = createRule(
  "Validate endpoint brackets in the fourth isBetween argument.",
  {
    invalid:
      "Use '()', '[]', '[)' or '(]' as the fourth argument of isBetween().",
  },
  (context, { call, text, kindName }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      if (
        args.length < 4 ||
        args.slice(0, 4).some((a) => a.type === "SpreadElement")
      ) {
        return;
      }
      const { receiver, name } = call(node);
      if (receiver !== "date" || name !== "isBetween") return;
      const arg = args[3];
      const pair = text(arg);
      const k = kindName(arg);
      if (
        (pair !== undefined && !brackets.has(pair)) ||
        k === "boolean" ||
        k === "number" ||
        k === "array"
      ) {
        context.report({ node: arg as never, messageId: "invalid" });
      }
    },
  }),
  { recommended: false },
);
