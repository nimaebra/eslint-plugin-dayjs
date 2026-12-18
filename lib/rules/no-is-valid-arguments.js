"use strict";
const rule = require("../analyze");
module.exports = rule(
  "Disallow ignored arguments to Day.js isValid().",
  {
    arguments:
      "isValid() takes no arguments. Pass the input to the Day.js factory before checking validity.",
  },
  (context, { call }) => ({
    CallExpression(node) {
      const { receiver, name } = call(node);
      if (
        receiver === "date" &&
        name === "isValid" &&
        node.arguments.some((a) => a.type !== "SpreadElement")
      )
        context.report({ node, messageId: "arguments" });
    },
  }),
);
