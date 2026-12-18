"use strict";
const rule = require("../analyze");
const { units, normalize } = require("../units");
const [, diffUnits] = units.get("diff");
module.exports = rule(
  "Catch a diff unit passed in place of the comparison date.",
  {
    missing:
      "diff() treats '{{unit}}' as the comparison date. Supply the date first and the unit second.",
  },
  (context, { call, text }) => ({
    CallExpression(node) {
      if (node.arguments.length !== 1) return;
      const { receiver, name } = call(node);
      if (receiver !== "date" || name !== "diff") return;
      const arg = node.arguments[0],
        unit = text(arg);
      if (unit && diffUnits.has(normalize(unit)))
        context.report({ node: arg, messageId: "missing", data: { unit } });
    },
  }),
);
