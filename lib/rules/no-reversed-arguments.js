"use strict";
const rule = require("../analyze");
const { units, normalize } = require("../units");
module.exports = rule(
  "Detect reversed amount and unit arguments.",
  {
    reversed: "{{name}}() expects {{order}}.",
  },
  (context, { call, kind, text }) => ({
    CallExpression(node) {
      const { receiver, name } = call(node);
      if (
        receiver !== "date" ||
        !["add", "subtract", "set"].includes(name) ||
        node.arguments.length !== 2
      )
        return;
      const [index, allowed] = units.get(name);
      const unit = text(node.arguments[1 - index]);
      if (
        unit &&
        allowed.has(normalize(unit)) &&
        kind(node.arguments[index]) === "number"
      )
        context.report({
          node,
          messageId: "reversed",
          data: {
            name,
            order: index ? "amount first, then unit" : "unit first, then value",
          },
        });
    },
  }),
);
