import createRule from "../analyze";
import type { AnyNode } from "../types";

const setter =
  /^set(?:(?:UTC)?(?:FullYear|Month|Date|Hours|Minutes|Seconds|Milliseconds)|Time|Year)$/;

export = createRule(
  "Catch discarded mutations of temporary native Date copies.",
  {
    discarded:
      "{{name}}() changes only the temporary Date from toDate(). Keep the copy or use the result of a Day.js setter.",
  },
  (context, { call, isDiscarded, unwrap, member }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      if (!isDiscarded(node)) return;
      const callee = unwrap(node.callee);
      const name = member(callee);
      if (typeof name !== "string" || !setter.test(name)) return;
      const copy = unwrap(callee?.object);
      if (copy?.type !== "CallExpression") return;
      const target = call(copy);
      if (target.receiver === "date" && target.name === "toDate") {
        context.report({
          node: node as never,
          messageId: "discarded",
          data: { name },
        });
      }
    },
  }),
  { recommended: true },
);
