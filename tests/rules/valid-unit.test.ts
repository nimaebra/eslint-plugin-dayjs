import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-unit",
  [
    "d.get('week'); d.get('quarter'); d.get('weekday');",
    "d.get('D'); d.set('date', 2); d.startOf('D');",
    "d.add(1,'d'); d.add(1,'M'); d.add(1,'m'); d.add(1,'ms');",
    "d.diff(b,'quarter'); d.isBefore(b,'isoWeek'); d.endOf('quarter');",
    "d.subtract(1,'DAYS'); d.add(1); d.add(duration); d.get(unit);",
    "d.isBetween(a,b,'[]'); d.isBetween(a,b,'minute','[)');",
    "d.add(...args, 'bad'); d.toDate().get('bad');",
    "d.set({day:3}); d.diff(a,'milliseconds'); d.startOf('weeks');",
    "let x=dayjs(); x=db; x.add(1,'D');",
    "function f(d){ d.add(3,'D'); }",
    "dayjs.duration(1,'day'); dayjs.duration(2,'weeks'); dayjs.duration(3,'M').as('hours');",
  ],
  [
    ["d.add(1,'D');", "date"],
    ["d.diff(other,'date');", "date"],
    ["d.subtract(7,'isoWeek');", "invalid"],
    ["d.get('isoWeek');", "invalid"],
    ["d.get('dayOfYear');", "invalid"],
    ["d.get('minutesx');", "invalid"],
    ["d.set('week', 2);", "invalid"],
    ["d.endOf('fortnight');", "invalid"],
    ["d.startOf('day').isSame(b,'yearsX');", "invalid"],
    ["d.isBetween(a,b,'bad');", "invalid"],
    ["const unit='minutesx'; d['add'](1,unit);", "invalid"],
    ["dayjs.utc().add(1,`min`);", "invalid"],
    ["dayjs().add(1,'');", "invalid"],
    ["dayjs.duration(1,'D');", "date"],
    ["dayjs.duration(1,'quarter');", "invalid"],
    ["dayjs.duration(1,'day').as('date');", "date"],
    ["dayjs.duration(1,'day').get('isoWeek');", "invalid"],
    ["let cur = dayjs(); cur = cur.add(1,'day'); cur.add(1,'D');", "date"],
    {
      code: "import dayjs from 'dayjs'; dayjs().add(1, 'Q');",
      settings: { dayjs: { plugins: [] } },
      errors: [{ messageId: "missingPlugin" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().startOf('isoWeek');",
      settings: { dayjs: { plugins: [] } },
      errors: [{ messageId: "missingPlugin" }],
    },
  ],
);

runTypedRule(
  "valid-unit",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.add(1, 'day').diff(d, 'quarter'); }",
    "import dayjs from 'dayjs'; import q from 'dayjs/plugin/quarterOfYear'; dayjs.extend(q); export const x = dayjs().add(1, 'Q');",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.add(1, 'D'); }",
      errors: [{ messageId: "date" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.diff(d, 'date'); }",
      errors: [{ messageId: "date" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.add(1, 'Q'); }",
      errors: [{ messageId: "missingPlugin" }],
    },
    {
      code: "import dayjs from 'dayjs'; import duration from 'dayjs/plugin/duration'; dayjs.extend(duration); export const x = dayjs.duration(1, 'D');",
      errors: [{ messageId: "date" }],
    },
  ],
);
