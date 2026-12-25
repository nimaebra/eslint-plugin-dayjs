import createRule from "../analyze";
import type { AnyNode } from "../types";

// Extension predicates can legitimately be tested for plugin availability.
const predicates = new Set(["isValid", "isSame", "isBefore", "isAfter"]);

export = createRule(
  "Catch missing calls to Day.js predicates in conditions.",
  {
    reference:
      "{{name}} is a function and always truthy. Call {{name}}() with the intended arguments.",
  },
  (context, { member, kind, isCondition }) => ({
    MemberExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const name = member(node);
      if (
        !node.optional &&
        name &&
        predicates.has(name) &&
        isCondition(node) &&
        kind(node.object) === "date"
      ) {
        context.report({
          node: node as never,
          messageId: "reference",
          data: { name },
        });
      }
    },
  }),
  { recommended: false },
);
