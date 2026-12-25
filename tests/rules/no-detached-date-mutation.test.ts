import { runRule, runTypedRule } from "../helper";

runRule(
  "no-detached-date-mutation",
  [
    "const timestamp=d.toDate().setHours(0);",
    "save(d.toDate().setDate(1)); const f=()=>d.toDate().setTime(0);",
    "const copy=d.toDate(); copy.setTime(0);",
    "d.toDate().getTime(); d.toDate().setCustom(0); unknown.toDate().setDate(1);",
    "d.setDate(1); new Date().setHours(12);",
  ],
  [
    ["d.toDate().setDate(1);", "discarded"],
    ["dayjs().toDate().setUTCHours(1,2,3);", "discarded"],
    ["d['toDate']()['setTime'](0);", "discarded"],
    ["d.startOf('day').toDate().setFullYear(2027);", "discarded"],
    ["d.toDate().setYear(90);", "discarded"],
    ["void d.toDate().setHours(0);", "discarded"],
    ["for (let i = 0; i < 1; d.toDate().setDate(i)) {}", "discarded"],
    ["(d.toDate().setHours(0), 1);", "discarded"],
  ],
);

runTypedRule(
  "no-detached-date-mutation",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { const c = d.toDate(); c.setHours(0); return c; }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { d.toDate().setHours(0); }",
      errors: [{ messageId: "discarded" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { d?.toDate().setHours(0); }",
      errors: [{ messageId: "discarded" }],
    },
  ],
);
