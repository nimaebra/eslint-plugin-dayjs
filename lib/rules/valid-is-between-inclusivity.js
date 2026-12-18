"use strict";
const rule = require("../analyze");
const { brackets } = require("../units");
module.exports = rule(
  "Validate endpoint brackets in the fourth isBetween argument.",
  {
    invalid:
      "Use '()', '[]', '[)' or '(]' as the fourth argument of isBetween().",
  },
  (context, { call, text, kind }) => ({
    CallExpression(node) {
      const args = node.arguments;
      if (
        args.length < 4 ||
        args.slice(0, 4).some((a) => a.type === "SpreadElement")
      )
        return;
      const { receiver, name } = call(node);
      if (receiver !== "date" || name !== "isBetween") return;
      const arg = args[3],
        pair = text(arg);
      if (
        (pair !== undefined && !brackets.has(pair)) ||
        ["boolean", "number", "array"].includes(kind(arg))
      )
        context.report({ node: arg, messageId: "invalid" });
    },
  }),
);
