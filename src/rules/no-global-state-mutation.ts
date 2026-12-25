import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Disallow mutating global Day.js locale or default timezone state.",
  {
    globalLocale:
      "dayjs.locale(...) mutates global state for all subsequent Day.js calls. Use instance-scoped d.locale(...) instead.",
    globalTimezone:
      "dayjs.tz.setDefault(...) mutates global timezone state across requests. Pass the timezone explicitly to dayjs.tz() or d.tz().",
  },
  (context, { call, kind, member, unwrap }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      const { receiver, name } = call(node);

      if (receiver === "factory" && name === "locale" && args.length >= 1) {
        context.report({ node: node as never, messageId: "globalLocale" });
        return;
      }

      const callee = unwrap(node.callee);
      if (
        callee?.type === "MemberExpression" &&
        member(callee) === "setDefault"
      ) {
        const obj = unwrap(callee.object);
        if (
          obj?.type === "MemberExpression" &&
          kind(obj.object) === "factory" &&
          member(obj) === "tz"
        ) {
          context.report({ node: node as never, messageId: "globalTimezone" });
        }
      }
    },
  }),
  { recommended: false },
);
