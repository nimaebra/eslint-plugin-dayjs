import { runRule, runTypedRule } from "../helper";

runRule(
  "no-diff-unit-as-input",
  [
    "d.diff(); d.diff(0); d.diff(dayjs()); d.diff('2026-01-15');",
    "d.diff(start,'days'); d.diff(start,'M',true);",
    "d.diff(input); d.diff(...args); other.diff('day');",
    "d.diff('date'); d.diff('tomorrow'); dayjs.duration(1,'day').diff('day');",
  ],
  [
    ["d.diff('day');", "missing"],
    ["d.diff('M');", "missing"],
    ["d.diff('ms');", "missing"],
    ["const unit='HOURS'; d.diff(unit);", "missing"],
    ["dayjs.utc().diff(`quarter`);", "missing"],
    ["d.add(2,'week')['diff']('weeks');", "missing"],
  ],
);

runTypedRule(
  "no-diff-unit-as-input",
  [
    "import type { Dayjs } from 'dayjs'; export function f(a: Dayjs, b: Dayjs) { return a.diff(b, 'day'); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(a: Dayjs) { return a.diff('day'); }",
      errors: [{ messageId: "missing" }],
    },
  ],
);
