"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Prevent treating a Day.js object as a validity check.",
  {
    truthy:
      "A Day.js object is truthy even for invalid input. Check .isValid() explicitly.",
  },
  (context, { kind, isCondition }) => ({
    CallExpression(node) {
      if (kind(node) !== "date" || node.optional) return;
      if (isCondition(node)) context.report({ node, messageId: "truthy" });
    },
  }),
);
