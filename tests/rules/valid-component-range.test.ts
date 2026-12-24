import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-component-range",
  [
    "d.month(0);",
    "d.month(11);",
    "d.month();",
    "d.month(m);",
    "d.day(0);",
    "d.day(6);",
    "d.date(0);",
    "d.date(31);",
    "d.quarter(1);",
    "d.quarter(4);",
    "d.isoWeekday(1);",
    "d.isoWeekday(7);",
    "d.set('month', 0);",
    "d.set('month', 11);",
    "d.set('day', 0);",
    "d.set('day', 6);",
    "d.set('date', 0);",
    "d.hour(24);",
    "d.minute(60);",
  ],
  [
    ["d.month(12);", "monthRange"],
    ["d.month(-1);", "monthRange"],
    ["d.day(7);", "dayRange"],
    ["d.day(15);", "dayRange"],
    ["d.day(-1);", "dayRange"],
    ["d.quarter(0);", "quarterRange"],
    ["d.quarter(5);", "quarterRange"],
    ["d.isoWeekday(0);", "isoWeekdayRange"],
    ["d.isoWeekday(8);", "isoWeekdayRange"],
    ["d.set('month', 12);", "monthRange"],
    ["d.set('M', -1);", "monthRange"],
    ["d.set('day', 15);", "dayRange"],
  ],
);

runTypedRule(
  "valid-component-range",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.month(11).day(6).date(0); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.month(12); }",
      errors: [{ messageId: "monthRange" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.day(15); }",
      errors: [{ messageId: "dayRange" }],
    },
  ],
);
