import createRule from "../analyze";
import type { AnyNode } from "../types";
import { brackets } from "../units";

export = createRule(
  "Keep isBetween inclusivity in the fourth argument.",
  {
    misplaced:
      "isBetween() expects granularity third and '{{pair}}' fourth. Use 'millisecond' for exact comparisons.",
  },
  (context, { call, text }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      const { receiver, name } = call(node);
      if (
        receiver !== "date" ||
        name !== "isBetween" ||
        args.slice(0, 2).some((a) => a.type === "SpreadElement")
      ) {
        return;
      }
      const arg = args[2];
      const pair = text(arg);
      if (pair !== undefined && brackets.has(pair)) {
        context.report({
          node: arg as never,
          messageId: "misplaced",
          data: { pair },
        });
      }
    },
  }),
  { recommended: false },
);
