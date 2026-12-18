"use strict";
const rule = require("../analyze");
const { brackets } = require("../units");
module.exports = rule(
  "Keep isBetween inclusivity in the fourth argument.",
  {
    misplaced:
      "isBetween() expects granularity third and '{{pair}}' fourth. Use 'millisecond' for exact comparisons.",
  },
  (context, { call, text }) => ({
    CallExpression(node) {
      const { receiver, name } = call(node);
      if (
        receiver !== "date" ||
        name !== "isBetween" ||
        node.arguments.slice(0, 2).some((a) => a.type === "SpreadElement")
      )
        return;
      const arg = node.arguments[2],
        pair = text(arg);
      if (brackets.has(pair))
        context.report({ node: arg, messageId: "misplaced", data: { pair } });
    },
  }),
);
