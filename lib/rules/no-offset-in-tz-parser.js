"use strict";
const rule = require("../analyze");
// Match explicit instants only. Never invoke the host's local date parser.
const instant =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i;
module.exports = rule(
  "Prevent reinterpretation of offset-bearing instants by dayjs.tz().",
  {
    offset:
      "This timestamp already specifies an instant. Use dayjs(input).tz(zone) to preserve it during conversion.",
  },
  (context, { call, text }) => ({
    CallExpression(node) {
      if (node.arguments.length !== 2) return;
      const { receiver, name } = call(node);
      if (receiver !== "factory" || name !== "tz") return;
      const [input, zone] = node.arguments;
      if (
        zone.type === "SpreadElement" ||
        /^(?:Etc\/)?(?:UTC|GMT)$/i.test(text(zone))
      )
        return;
      const value = text(input);
      if (value && instant.test(value))
        context.report({ node: input, messageId: "offset" });
    },
  }),
);
