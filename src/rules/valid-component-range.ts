import createRule from "../analyze";
import type { AnyNode } from "../types";
import { normalize } from "../units";

export = createRule(
  "Detect out-of-range numeric literals passed to Day.js component setters.",
  {
    monthRange:
      "month() is 0-indexed (0 for January through 11 for December). Value {{value}} rolls into another year.",
    dayRange:
      "day() sets the day of the week (0-6). Value {{value}} rolls into another week; use date() for day of month (1-31).",
    quarterRange:
      "quarter() expects a value from 1 to 4. Value {{value}} rolls into another year.",
    isoWeekdayRange:
      "isoWeekday() expects a value from 1 (Monday) to 7 (Sunday). Value {{value}} rolls into another week.",
  },
  (context, { call, text, numericValue }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (receiver !== "date" || !name) return;
      const args = node.arguments ?? [];

      if (args.length === 1 && args[0].type !== "SpreadElement") {
        const val = numericValue(args[0]);
        if (val === undefined || !Number.isFinite(val)) return;
        if (name === "month" && (val < 0 || val > 11)) {
          context.report({
            node: args[0] as never,
            messageId: "monthRange",
            data: { value: String(val) },
          });
        } else if (name === "day" && (val < 0 || val > 6)) {
          context.report({
            node: args[0] as never,
            messageId: "dayRange",
            data: { value: String(val) },
          });
        } else if (name === "quarter" && (val < 1 || val > 4)) {
          context.report({
            node: args[0] as never,
            messageId: "quarterRange",
            data: { value: String(val) },
          });
        } else if (name === "isoWeekday" && (val < 1 || val > 7)) {
          context.report({
            node: args[0] as never,
            messageId: "isoWeekdayRange",
            data: { value: String(val) },
          });
        }
        return;
      }

      if (
        name === "set" &&
        args.length === 2 &&
        args[0].type !== "SpreadElement" &&
        args[1].type !== "SpreadElement"
      ) {
        const unit = text(args[0]);
        const val = numericValue(args[1]);
        if (unit === undefined || val === undefined || !Number.isFinite(val)) {
          return;
        }
        const normalized = normalize(unit);
        if (normalized === "month" && (val < 0 || val > 11)) {
          context.report({
            node: args[1] as never,
            messageId: "monthRange",
            data: { value: String(val) },
          });
        } else if (normalized === "day" && (val < 0 || val > 6)) {
          context.report({
            node: args[1] as never,
            messageId: "dayRange",
            data: { value: String(val) },
          });
        }
      }
    },
  }),
  { recommended: true },
);
