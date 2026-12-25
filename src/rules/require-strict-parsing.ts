import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Require strict parsing (true) when parsing strings with a format argument.",
  {
    missingStrict:
      "Pass true as the strict argument to {{name}}() when parsing with a format to prevent silent rollover of invalid dates.",
    strictFalse:
      "Strict parsing is disabled (false) in {{name}}(). Pass true to reject invalid calendar dates and partial matches.",
  },
  (context, { call, parseArgs, isFormat, unwrap }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const pArgs = parseArgs(node);
      if (!pArgs || !isFormat(pArgs[1])) return;
      const { name } = call(node);
      const displayName = name === "utc" ? "dayjs.utc" : "dayjs";

      if (pArgs.length === 2) {
        context.report({
          node: node as never,
          messageId: "missingStrict",
          data: { name: displayName },
        });
        return;
      }

      if (pArgs.length === 3) {
        const arg2 = unwrap(pArgs[2]);
        if (arg2?.type === "Literal" && typeof arg2.value === "boolean") {
          if (arg2.value === false) {
            context.report({
              node: pArgs[2] as never,
              messageId: "strictFalse",
              data: { name: displayName },
            });
          }
          return;
        }
        // Only flag missing strict when arg2 is clearly a locale string.
        if (arg2?.type === "Literal" && typeof arg2.value === "string") {
          context.report({
            node: node as never,
            messageId: "missingStrict",
            data: { name: displayName },
          });
        }
        return;
      }

      if (pArgs.length === 4) {
        const arg3 = unwrap(pArgs[3]);
        if (arg3?.type === "Literal" && arg3.value === false) {
          context.report({
            node: pArgs[3] as never,
            messageId: "strictFalse",
            data: { name: displayName },
          });
        }
      }
    },
  }),
  { recommended: false },
);
