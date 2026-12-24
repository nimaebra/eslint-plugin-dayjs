import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Prevent treating a Day.js object as a validity check.",
  {
    truthy:
      "A Day.js object is truthy even for invalid input. Check .isValid() explicitly.",
  },
  (context, { isCondition, isDefinitelyTruthyDayjs }) => {
    function check(rawNode: unknown): void {
      const node = rawNode as AnyNode;
      if (node.optional) return;
      // Avoid double-reporting nested wrapped nodes (e.g. MemberExpression inside CallExpression or vice versa).
      if (node.type === "CallExpression" && isCondition(node)) {
        if (isDefinitelyTruthyDayjs(node)) {
          context.report({ node: node as never, messageId: "truthy" });
        }
        return;
      }
      if (
        (node.type === "Identifier" || node.type === "MemberExpression") &&
        isCondition(node) &&
        isDefinitelyTruthyDayjs(node)
      ) {
        context.report({ node: node as never, messageId: "truthy" });
      }
    }
    return {
      CallExpression: check,
      Identifier: check,
      MemberExpression: check,
    };
  },
  { recommended: true },
);
