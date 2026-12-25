import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Prevent mixing Unix seconds and milliseconds.",
  {
    seconds:
      "{{name}}() expects milliseconds. Use dayjs.unix() for seconds or multiply by 1000.",
    ms: "dayjs.unix() expects seconds. Pass milliseconds to dayjs() instead.",
  },
  (context, { call, kind, numericValue }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (receiver !== "factory" || !name) return;
      const arg = node.arguments?.[0];
      if (!arg || arg.type === "SpreadElement") return;
      const input = kind(arg);
      const num = numericValue(arg);

      const isSeconds =
        input === "seconds" ||
        (num !== undefined &&
          Number.isInteger(num) &&
          num >= 1e9 &&
          num < 1e10);
      const isMs =
        input === "ms" ||
        (num !== undefined &&
          Number.isInteger(num) &&
          num >= 1e11 &&
          num < 1e14);

      if (isSeconds && (name === "dayjs" || name === "utc" || name === "tz")) {
        context.report({
          node: arg as never,
          messageId: "seconds",
          data: { name },
        });
      } else if (isMs && name === "unix") {
        context.report({ node: arg as never, messageId: "ms", data: { name } });
      }
    },
  }),
  { recommended: true },
);
