"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Prevent treating a Day.js object as a validity check.",
  {
    truthy:
      "A Day.js object is truthy even for invalid input. Check .isValid() explicitly.",
  },
  (context, { kind, outer }) => ({
    CallExpression(node) {
      if (kind(node) !== "date" || node.optional) return;
      const expr = outer(node),
        p = expr.parent;
      if (expr.type === "ChainExpression") return;
      if (
        (p.test === expr &&
          [
            "IfStatement",
            "WhileStatement",
            "DoWhileStatement",
            "ForStatement",
            "ConditionalExpression",
          ].includes(p.type)) ||
        (p.type === "UnaryExpression" && p.operator === "!") ||
        (p.type === "LogicalExpression" &&
          p.left === expr &&
          p.operator !== "??")
      )
        context.report({ node, messageId: "truthy" });
    },
  }),
);
