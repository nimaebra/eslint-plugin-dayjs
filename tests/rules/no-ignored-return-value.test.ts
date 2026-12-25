import { runRule, runTypedRule } from "../helper";

runRule(
  "no-ignored-return-value",
  [
    "const next=d.add(1,'day'); save(next);",
    "function f(){ return d.subtract(1,'day'); }",
    "items.map(x=>dayjs(x).add(1,'day'));",
    "d.year(); d.locale(); d.utcOffset(); d.isValid(); d.format();",
    "d.toDate().setDate(1); dayjs.locale('de');",
    "import bm from 'dayjs/plugin/badMutable'; d.add(1,'day'); dayjs.extend(bm);",
    "dayjs.extend(require('dayjs/plugin/badMutable')); d.set('day',1);",
    {
      code: "import t from 'dayjs'; t().add(1,'day');",
      settings: { dayjs: { mutable: true } },
    },
    "d.month(undefined); d.date(maybeUndefined);",
    "const dur = dayjs.duration(1, 'day'); const two = dur.add(1, 'day');",
  ],
  [
    ["d.add(1,'day');", "ignored"],
    ["d.add(1,'day').startOf('hour');", "ignored"],
    ["d.subtract(2,'week');", "ignored"],
    ["dayjs().endOf('day');", "ignored"],
    ["d.set('day',1);", "ignored"],
    ["d.month(0);", "ignored"],
    ["d.locale('fr');", "ignored"],
    ["d.utcOffset(-300);", "ignored"],
    ["d.tz('Europe/London');", "ignored"],
    ["d.clone();", "ignored"],
    ["void d.add(1,'day');", "ignored"],
    [
      "for (let cur = dayjs(); cur.isBefore(end); cur.add(1,'day')) {}",
      "ignored",
    ],
    ["dayjs.duration(1,'day').add(2,'hour');", "ignored"],
    ["(d.add(1,'day'), save());", "ignored"],
  ],
);

runTypedRule(
  "no-ignored-return-value",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.add(1, 'day'); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { d.add(1, 'day'); }",
      errors: [{ messageId: "ignored" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(start: Dayjs, end: Dayjs) { for (let c = start; c.isBefore(end); c.add(1, 'day')) {} }",
      errors: [{ messageId: "ignored" }],
    },
  ],
);
