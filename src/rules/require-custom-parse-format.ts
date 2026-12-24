import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Require customParseFormat plugin when parsing strings with a format argument.",
  {
    missingPlugin:
      "Parsing with a format argument in {{name}}() requires the 'customParseFormat' plugin. Without it, Day.js ignores the format string.",
  },
  (context, { call, parseArgs, isFormat, hasPluginInfo, hasPlugin }) => {
    if (!hasPluginInfo) return {};

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        if (hasPlugin("customParseFormat")) return;
        const { receiver, name } = call(node);
        const pArgs = parseArgs(node);
        if (pArgs && isFormat(pArgs[1])) {
          context.report({
            node: pArgs[1] as never,
            messageId: "missingPlugin",
            data: { name: name === "utc" ? "dayjs.utc" : "dayjs" },
          });
          return;
        }
        const args = node.arguments ?? [];
        if (
          receiver === "factory" &&
          name === "tz" &&
          args.length === 3 &&
          args.every((a) => a.type !== "SpreadElement") &&
          isFormat(args[1])
        ) {
          context.report({
            node: args[1] as never,
            messageId: "missingPlugin",
            data: { name: "dayjs.tz" },
          });
        }
      },
    };
  },
  { recommended: false },
);
