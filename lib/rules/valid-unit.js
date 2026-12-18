"use strict";
const rule = require("../analyze");
const { units, brackets, normalize } = require("../units");
module.exports = rule(
  "Validate literal units against each Day.js method.",
  {
    invalid: "'{{unit}}' is not a supported unit for {{name}}().",
    date: "'{{unit}}' in {{name}}() falls back to milliseconds. Did you mean 'day'?",
  },
  (context, { call, text }) => ({
    CallExpression(node) {
      const { receiver, name } = call(node);
      if (receiver !== "date" || !units.has(name)) return;
      const [index, allowed] = units.get(name);
      const arg = node.arguments[index],
        unit = text(arg);
      if (
        unit === undefined ||
        node.arguments.slice(0, index).some((a) => a.type === "SpreadElement")
      )
        return;
      if (name === "isBetween" && brackets.has(unit)) return;
      const normalized = normalize(unit);
      if (!allowed.has(normalized))
        context.report({
          node: arg,
          messageId: normalized === "date" ? "date" : "invalid",
          data: { unit, name },
        });
    },
  }),
);
