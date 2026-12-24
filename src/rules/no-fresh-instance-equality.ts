import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Detect identity comparisons against fresh Day.js objects.",
  {
    identity:
      "This compares object identity with a new Day.js instance. Use {{example}} to compare dates.",
  },
  (context, { isDayjs, isFreshDayjs }) => ({
    BinaryExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { left, right, operator } = node;
      if (
        operator !== "===" &&
        operator !== "!==" &&
        operator !== "==" &&
        operator !== "!="
      ) {
        return;
      }
      if (
        isDayjs(left) &&
        isDayjs(right) &&
        (isFreshDayjs(left) || isFreshDayjs(right))
      ) {
        context.report({
          node: node as never,
          messageId: "identity",
          data: {
            example: operator.startsWith("!")
              ? "!a.isSame(b)"
              : "a.isSame(b)",
          },
        });
      }
    },
  }),
  { recommended: true },
);
