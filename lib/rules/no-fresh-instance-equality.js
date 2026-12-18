"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Detect identity comparisons against fresh Day.js objects.",
  {
    identity:
      "This compares object identity with a new Day.js instance. Use {{example}} to compare dates.",
  },
  (context, { kind, call, unwrap }) => {
    function fresh(node) {
      node = unwrap(node);
      if (node.type !== "CallExpression" || node.optional) return false;
      const { receiver, name } = call(node);
      return (
        (receiver === "factory" && ["dayjs", "unix", "utc"].includes(name)) ||
        (receiver === "date" && name === "clone")
      );
    }
    return {
      BinaryExpression(node) {
        const { left, right, operator } = node;
        if (!["===", "!==", "==", "!="].includes(operator)) return;
        if (
          kind(left) === "date" &&
          kind(right) === "date" &&
          (fresh(left) || fresh(right))
        )
          context.report({
            node,
            messageId: "identity",
            data: {
              example: operator.startsWith("!")
                ? "!a.isSame(b)"
                : "a.isSame(b)",
            },
          });
      },
    };
  },
);
