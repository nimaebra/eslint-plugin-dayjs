import { runRule, runTypedRule } from "../helper";

runRule(
  "no-fresh-instance-equality",
  [
    "const b=dayjs(); d===b; d===d; d.isSame(b);",
    "d===null; dayjs()!==undefined; d < dayjs(); dayjs() == 0;",
    "dayjs()===unknown; d.toDate()===dayjs(); d.unix()===dayjs().unix();",
  ],
  [
    ["d===dayjs();", "identity"],
    ["dayjs(a) != dayjs(b);", "identity"],
    ["d.clone() !== d;", "identity"],
    ["dayjs.utc() == d;", "identity"],
    ["d === dayjs.unix(0);", "identity"],
    ["d === dayjs.tz('2025-01-01', 'UTC');", "identity"],
    ["d === d.add(1, 'day');", "identity"],
    ["d === d.startOf('day');", "identity"],
    ["d !== d.subtract(1, 'hour');", "identity"],
  ],
);

runTypedRule(
  "no-fresh-instance-equality",
  [
    "import type { Dayjs } from 'dayjs'; export function f(a: Dayjs, b: Dayjs) { return a === b; }",
    "import type { Dayjs } from 'dayjs'; export function f(a: Dayjs, b: Dayjs) { return a.isSame(b); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(a: Dayjs) { return a === a.startOf('day'); }",
      errors: [{ messageId: "identity" }],
    },
  ],
);
