import createRule from "../analyze";
import { analyzeFormatString } from "../format";
import type { AnyNode } from "../types";

export = createRule(
  "Validate Day.js format and parse format tokens for common mistakes.",
  {
    lowercaseYear:
      "Token '{{token}}' is not a valid Day.js year token. Use '{{suggestion}}'.",
    singleUppercaseYear:
      "Token 'Y' is not a valid Day.js year token. Use '{{suggestion}}'.",
    weekdayAsDate:
      "Token 'dd' formats the weekday name, not day of month. Use 'DD' in date formats.",
    minuteAsMonth:
      "Token 'mm' formats minutes, not months. Use 'MM' in date formats.",
    monthAsMinute:
      "Token 'MM' formats months, not minutes. Use 'mm' in time formats.",
    uppercaseSeconds:
      "Token 'SS' is not a valid Day.js seconds token. Use 'ss' for seconds or 'SSS' for milliseconds.",
    lowercaseMilliseconds:
      "Token 'sss' formats seconds instead of milliseconds. Use 'SSS' for milliseconds.",
    twelveHourNoMeridiem:
      "Token '{{token}}' uses a 12-hour clock without 'a' or 'A'. Use '{{suggestion}}' for 24-hour time or add 'A'/'a'.",
    unescapedText:
      "Unescaped text '{{token}}' contains Day.js format tokens and will be expanded. Wrap literal text in brackets: '{{suggestion}}'.",
    missingPluginToken:
      "Format token '{{token}}' requires the '{{plugin}}' plugin to be registered.",
  },
  (context, { call, parseArgs, text, unwrap, hasPluginInfo, hasPlugin }) => {
    const opts = {
      knownPlugins: hasPluginInfo,
      hasAdvancedFormat: hasPlugin("advancedFormat"),
      hasLocalizedFormat: hasPlugin("localizedFormat"),
    };

    function checkFormatNode(argNode: AnyNode | undefined): void {
      const n = unwrap(argNode);
      if (!n) return;
      if (n.type === "ArrayExpression") {
        const elems = (n.elements ?? []) as Array<AnyNode | null>;
        for (const elem of elems) {
          if (elem) checkFormatNode(elem);
        }
        return;
      }
      const value = text(n);
      if (typeof value !== "string") return;
      const diagnostics = analyzeFormatString(value, opts);
      for (const d of diagnostics) {
        context.report({
          node: n as never,
          messageId: d.messageId,
          data: {
            token: d.token,
            suggestion: d.suggestion ?? "",
            plugin: d.plugin ?? "",
          },
        });
      }
    }

    return {
      CallExpression(rawNode) {
        const node = rawNode as unknown as AnyNode;
        const { receiver, name } = call(node);
        const args = node.arguments ?? [];

        if (
          (receiver === "date" || receiver === "duration") &&
          name === "format"
        ) {
          if (args.length >= 1 && args[0]?.type !== "SpreadElement") {
            checkFormatNode(args[0]);
          }
          return;
        }

        const pArgs = parseArgs(node);
        if (pArgs && pArgs[1]) {
          checkFormatNode(pArgs[1]);
          return;
        }

        if (
          receiver === "factory" &&
          name === "tz" &&
          args.length === 3 &&
          args.every((a) => a.type !== "SpreadElement")
        ) {
          checkFormatNode(args[1]);
        }
      },
    };
  },
  { recommended: true },
);
