"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Prevent mixing Unix seconds and milliseconds.",
  {
    seconds:
      "{{name}}() expects milliseconds. Use dayjs.unix() for seconds or multiply by 1000.",
    ms: "dayjs.unix() expects seconds. Pass milliseconds to dayjs() instead.",
  },
  (context, { call, kind }) => ({
    CallExpression(node) {
      const { receiver, name } = call(node);
      if (receiver !== "factory") return;
      const arg = node.arguments[0],
        input = kind(arg);
      if (
        (input === "seconds" && ["dayjs", "utc", "tz"].includes(name)) ||
        (input === "ms" && name === "unix")
      )
        context.report({ node: arg, messageId: input, data: { name } });
    },
  }),
);
