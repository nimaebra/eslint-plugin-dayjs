"use strict";
const rule = require("../analyze");
// Extension predicates can legitimately be tested for plugin availability.
const predicates = new Set(["isValid", "isSame", "isBefore", "isAfter"]);
module.exports = rule(
  "Catch missing calls to Day.js predicates in conditions.",
  {
    reference:
      "{{name}} is a function and always truthy. Call {{name}}() with the intended arguments.",
  },
  (context, { member, kind, isCondition }) => ({
    MemberExpression(node) {
      const name = member(node);
      if (
        !node.optional &&
        predicates.has(name) &&
        isCondition(node) &&
        kind(node.object) === "date"
      )
        context.report({ node, messageId: "reference", data: { name } });
    },
  }),
);
