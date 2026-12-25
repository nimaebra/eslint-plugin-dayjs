import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-utc-offset",
  [
    "d.utcOffset();",
    "d.utcOffset('+05:30');",
    "d.utcOffset('-0800');",
    "d.utcOffset('+02');",
    "d.utcOffset('-12:00');",
    "d.utcOffset('+14:00');",
    "d.utcOffset('+00:00');",
    "d.utcOffset(0);",
    "d.utcOffset(5);",
    "d.utcOffset(-8);",
    "d.utcOffset(-12);",
    "d.utcOffset(14);",
    "d.utcOffset(330);",
    "d.utcOffset(-480);",
    "d.utcOffset(-720);",
    "d.utcOffset(840);",
    "d.utcOffset(offset);",
    "d.utcOffset(...args);",
  ],
  [
    ["d.utcOffset('UTC+5');", "invalidString"],
    ["d.utcOffset('+5');", "invalidString"],
    ["d.utcOffset('GMT-5');", "invalidString"],
    ["d.utcOffset('+05:99');", "invalidString"],
    ["d.utcOffset('+25:00');", "invalidString"],
    ["d.utcOffset('');", "invalidString"],
    ["d.utcOffset(15);", "outOfRange"],
    ["d.utcOffset(-15);", "outOfRange"],
    ["d.utcOffset(3600);", "outOfRange"],
    ["d.utcOffset(3600000);", "outOfRange"],
    ["d.utcOffset(-18000);", "outOfRange"],
  ],
);

runTypedRule(
  "valid-utc-offset",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.utcOffset('+05:30'); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.utcOffset('UTC+5'); }",
      errors: [{ messageId: "invalidString" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.utcOffset(3600); }",
      errors: [{ messageId: "outOfRange" }],
    },
  ],
);
