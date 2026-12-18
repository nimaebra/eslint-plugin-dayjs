"use strict";
const rule = require("../analyze");
const setter =
  /^set(?:(?:UTC)?(?:FullYear|Month|Date|Hours|Minutes|Seconds|Milliseconds)|Time|Year)$/;
module.exports = rule(
  "Catch discarded mutations of temporary native Date copies.",
  {
    discarded:
      "{{name}}() changes only the temporary Date from toDate(). Keep the copy or use the result of a Day.js setter.",
  },
  (context, { call, outer, unwrap, member }) => ({
    CallExpression(node) {
      if (outer(node).parent.type !== "ExpressionStatement") return;
      const callee = unwrap(node.callee);
      const name = member(callee);
      if (typeof name !== "string" || !setter.test(name)) return;
      const copy = unwrap(callee.object);
      if (copy.type !== "CallExpression") return;
      const target = call(copy);
      if (target.receiver === "date" && target.name === "toDate")
        context.report({ node, messageId: "discarded", data: { name } });
    },
  }),
);
