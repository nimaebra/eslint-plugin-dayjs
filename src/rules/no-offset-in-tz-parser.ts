import createRule from "../analyze";
import type { AnyNode } from "../types";

// Match explicit instants only. Never invoke the host's local date parser.
const instant =
  /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i;

export = createRule(
  "Prevent reinterpretation of offset-bearing instants by dayjs.tz().",
  {
    offset:
      "This timestamp already specifies an instant. Use dayjs(input).tz(zone) to preserve it during conversion.",
  },
  (context, { call, text, unwrap, isDayjs, isNativeDate }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const args = node.arguments ?? [];
      if (args.length !== 2) return;
      const { receiver, name } = call(node);
      if (receiver !== "factory" || name !== "tz") return;
      const [input, zone] = args;
      const zoneText = text(zone);
      if (
        zone.type === "SpreadElement" ||
        (zoneText !== undefined && /^(?:Etc\/)?(?:UTC|GMT)$/i.test(zoneText))
      ) {
        return;
      }
      const value = text(input);
      if (value && instant.test(value)) {
        context.report({ node: input as never, messageId: "offset" });
        return;
      }
      const expr = unwrap(input);
      if (expr?.type === "CallExpression" && !expr.optional) {
        const inner = call(expr);
        if (
          (inner.name === "toISOString" || inner.name === "toJSON") &&
          expr.callee?.type === "MemberExpression" &&
          (isDayjs(expr.callee.object) || isNativeDate(expr.callee.object))
        ) {
          context.report({ node: input as never, messageId: "offset" });
        }
      }
    },
  }),
  { recommended: true },
);
