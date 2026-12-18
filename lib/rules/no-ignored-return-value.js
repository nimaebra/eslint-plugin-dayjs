"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Capture the result of immutable Day.js transformations.",
  {
    ignored:
      "{{name}}() returns a new Day.js instance. Store, return or use the result.",
  },
  (context, { call, kind, outer, mutable }) => {
    const discarded = [];
    return {
      CallExpression(node) {
        const { receiver, name } = call(node);
        if (
          receiver === "factory" &&
          name === "extend" &&
          kind(node.arguments[0]) === "mutable"
        )
          mutable = true;
        if (
          receiver === "date" &&
          kind(node) === "date" &&
          outer(node).parent.type === "ExpressionStatement"
        )
          discarded.push({ node, messageId: "ignored", data: { name } });
      },
      "Program:exit"() {
        if (!mutable) for (const report of discarded) context.report(report);
      },
    };
  },
);
