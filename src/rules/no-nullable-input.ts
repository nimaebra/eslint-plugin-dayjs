import createRule from "../analyze";
import type { AnyNode } from "../types";

interface Options {
  allowUndefined?: boolean;
  allowNull?: boolean;
}

export = createRule(
  "Disallow nullable or undefined expressions passed to Day.js parsers.",
  {
    nullableUndefined:
      "Input type includes undefined, which Day.js silently parses as the current time. Guard it or call dayjs() with no arguments.",
    nullableNull:
      "Input type includes null, which Day.js silently parses as Invalid Date. Guard it before passing to {{name}}().",
    nullableBoth:
      "Input type includes null and undefined. Day.js parses null as Invalid Date and undefined as the current time.",
  },
  (context, { call, getTypeInfo, hasTypeChecker, unwrap }) => {
    if (!hasTypeChecker) return {};
    const options = (context.options[0] as Options | undefined) ?? {};
    const allowUndefined = options.allowUndefined === true;
    const allowNull = options.allowNull === true;

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const { receiver, name } = call(node);
        if (receiver !== "factory") return;
        if (name !== "dayjs" && name !== "utc" && name !== "tz") return;
        const args = node.arguments ?? [];
        if (args.length === 0 || args[0].type === "SpreadElement") return;
        const arg = args[0];
        const unwrapped = unwrap(arg);
        // Literal null is handled by no-ambiguous-date-input to avoid duplicate diagnostics.
        if (unwrapped?.type === "Literal" && unwrapped.value === null) return;

        const info = getTypeInfo(arg);
        if (!info) return;
        const hasNull = !allowNull && info.includesNull;
        const hasUndef = !allowUndefined && info.includesUndefined;
        if (!hasNull && !hasUndef) return;

        const messageId =
          hasNull && hasUndef
            ? "nullableBoth"
            : hasNull
              ? "nullableNull"
              : "nullableUndefined";
        context.report({
          node: arg as never,
          messageId,
          data: { name },
        });
      },
    };
  },
  {
    schema: [
      {
        type: "object",
        properties: {
          allowUndefined: { type: "boolean" },
          allowNull: { type: "boolean" },
        },
        additionalProperties: false,
      },
    ],
    recommended: false,
  },
);
