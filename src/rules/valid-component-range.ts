import createRule from "../analyze";
import type { AnyNode } from "../types";
import { normalize } from "../units";

interface RangeSpec {
  min: number;
  max: number;
  messageId: string;
}

const DIRECT_RANGES = new Map<string, RangeSpec>([
  ["month", { min: 0, max: 11, messageId: "monthRange" }],
  ["months", { min: 0, max: 11, messageId: "monthRange" }],
  ["date", { min: 1, max: 31, messageId: "dateRange" }],
  ["dates", { min: 1, max: 31, messageId: "dateRange" }],
  ["day", { min: 0, max: 6, messageId: "dayRange" }],
  ["days", { min: 0, max: 6, messageId: "dayRange" }],
  ["hour", { min: 0, max: 23, messageId: "hourRange" }],
  ["hours", { min: 0, max: 23, messageId: "hourRange" }],
  ["minute", { min: 0, max: 59, messageId: "minuteRange" }],
  ["minutes", { min: 0, max: 59, messageId: "minuteRange" }],
  ["second", { min: 0, max: 59, messageId: "secondRange" }],
  ["seconds", { min: 0, max: 59, messageId: "secondRange" }],
  ["millisecond", { min: 0, max: 999, messageId: "millisecondRange" }],
  ["milliseconds", { min: 0, max: 999, messageId: "millisecondRange" }],
  ["weekday", { min: 0, max: 6, messageId: "weekdayRange" }],
  ["isoWeekday", { min: 1, max: 7, messageId: "isoWeekdayRange" }],
  ["quarter", { min: 1, max: 4, messageId: "quarterRange" }],
  ["quarters", { min: 1, max: 4, messageId: "quarterRange" }],
  ["dayOfYear", { min: 1, max: 366, messageId: "dayOfYearRange" }],
]);

const SET_RANGES = new Map<string, RangeSpec>([
  ["month", { min: 0, max: 11, messageId: "monthRange" }],
  ["date", { min: 1, max: 31, messageId: "dateRange" }],
  ["day", { min: 0, max: 6, messageId: "dayRange" }],
  ["hour", { min: 0, max: 23, messageId: "hourRange" }],
  ["minute", { min: 0, max: 59, messageId: "minuteRange" }],
  ["second", { min: 0, max: 59, messageId: "secondRange" }],
  ["millisecond", { min: 0, max: 999, messageId: "millisecondRange" }],
]);

export = createRule(
  "Detect out-of-range numeric literals passed to Day.js component setters.",
  {
    monthRange:
      "month() is 0-indexed (0 for January through 11 for December). Value {{value}} rolls into another year.",
    dateRange:
      "date() expects a day of the month from 1 to 31. Value {{value}} rolls into another month.",
    dayRange:
      "day() sets the day of the week (0-6). Value {{value}} rolls into another week; use date() for day of month (1-31).",
    hourRange:
      "hour() expects a value from 0 to 23. Value {{value}} rolls into another day.",
    minuteRange:
      "minute() expects a value from 0 to 59. Value {{value}} rolls into another hour.",
    secondRange:
      "second() expects a value from 0 to 59. Value {{value}} rolls into another minute.",
    millisecondRange:
      "millisecond() expects a value from 0 to 999. Value {{value}} rolls into another second.",
    weekdayRange:
      "weekday() expects a locale-aware day of the week from 0 to 6. Value {{value}} rolls into another week.",
    quarterRange:
      "quarter() expects a value from 1 to 4. Value {{value}} rolls into another year.",
    isoWeekdayRange:
      "isoWeekday() expects a value from 1 (Monday) to 7 (Sunday). Value {{value}} rolls into another week.",
    dayOfYearRange:
      "dayOfYear() expects a value from 1 to 366. Value {{value}} rolls into another year.",
  },
  (context, { call, text, numericValue }) => ({
    CallExpression(rawNode) {
      const node = rawNode as unknown as AnyNode;
      const { receiver, name } = call(node);
      if (receiver !== "date" || !name) return;
      const args = node.arguments ?? [];

      if (args.length === 1 && args[0].type !== "SpreadElement") {
        const spec = DIRECT_RANGES.get(name);
        if (!spec) return;
        const val = numericValue(args[0]);
        if (val === undefined || !Number.isFinite(val)) return;
        if (val < spec.min || val > spec.max) {
          context.report({
            node: args[0] as never,
            messageId: spec.messageId,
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
        const spec = SET_RANGES.get(normalize(unit));
        if (spec && (val < spec.min || val > spec.max)) {
          context.report({
            node: args[1] as never,
            messageId: spec.messageId,
            data: { value: String(val) },
          });
        }
      }
    },
  }),
  { recommended: true },
);
