"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Keep the strict parsing flag after the format and optional locale.",
  {
    format:
      "The second argument is a format. Supply a format before the strict boolean.",
    order:
      "Pass the locale before the strict flag: (input, format, locale, strict).",
  },
  (context, { parseArgs, isFormat, kind, text }) => ({
    CallExpression(node) {
      const args = parseArgs(node);
      if (!args) return;
      const [, format, third, fourth] = args;
      if (kind(format) === "boolean")
        context.report({ node: format, messageId: "format" });
      else if (isFormat(format) && kind(third) === "boolean" && text(fourth))
        context.report({ node: third, messageId: "order" });
    },
  }),
);
