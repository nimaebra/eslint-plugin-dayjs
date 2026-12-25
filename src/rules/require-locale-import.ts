import createRule from "../analyze";
import type { AnyNode } from "../types";

export = createRule(
  "Require importing a Day.js locale before using it.",
  {
    missingLocale:
      "Locale '{{locale}}' is not imported or configured. Without importing 'dayjs/locale/{{locale}}', Day.js silently falls back to English.",
  },
  (context, { call, parseArgs, isFormat, text, hasLocaleInfo, hasLocale }) => {
    if (!hasLocaleInfo) return {};

    function checkLocaleNode(argNode: AnyNode | undefined): void {
      if (!argNode || argNode.type === "SpreadElement") return;
      const loc = text(argNode);
      if (!loc) return;
      if (!hasLocale(loc)) {
        context.report({
          node: argNode as never,
          messageId: "missingLocale",
          data: { locale: loc.toLowerCase() },
        });
      }
    }

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const args = node.arguments ?? [];
        const { receiver, name } = call(node);

        if (
          (receiver === "date" || receiver === "duration") &&
          name === "locale" &&
          args.length >= 1
        ) {
          checkLocaleNode(args[0]);
          return;
        }

        // Only check 1-arg dayjs.locale("fr"); 2+ args defines a custom locale.
        if (receiver === "factory" && name === "locale" && args.length === 1) {
          checkLocaleNode(args[0]);
          return;
        }

        const pArgs = parseArgs(node);
        if (pArgs && pArgs.length >= 3 && isFormat(pArgs[1])) {
          checkLocaleNode(pArgs[2]);
        }
      },
    };
  },
  { recommended: false },
);
