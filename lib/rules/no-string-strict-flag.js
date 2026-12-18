"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Require boolean strict parsing flags instead of boolean strings.",
  {
    string:
      "The string '{{value}}' is not a strict parsing flag. Pass the boolean {{value}}.",
  },
  (context, { parseArgs, isFormat, text, kind }) => ({
    CallExpression(node) {
      const args = parseArgs(node);
      if (!args || args.length < 3 || !isFormat(args[1])) return;
      // A third string can name a locale when a fourth argument is present.
      if (args.length === 4 && kind(args[2]) === "boolean") return;
      const arg = args.at(-1),
        value = text(arg);
      if (value === "true" || value === "false")
        context.report({ node: arg, messageId: "string", data: { value } });
    },
  }),
);
