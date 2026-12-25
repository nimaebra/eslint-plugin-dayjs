import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-duration-input",
  [
    "dayjs.duration('P1D');",
    "dayjs.duration('PT1H30M');",
    "dayjs.duration('-P2W');",
    "dayjs.duration('P1Y2M3DT4H5M6S');",
    "dayjs.duration({ days: 2, hours: 3 });",
    "dayjs.duration({ d: 1, m: 30 });",
    "dayjs.duration(1000);",
    "dayjs.duration(1, 'day');",
    "dayjs.duration(raw);",
    "dayjs.duration({ ...extra });",
    "dayjs.duration('P1D').add('PT2H');",
    "dayjs.duration('P1D').subtract({ hours: 1 });",
    "dayjs.duration('P1D').add(1, 'day');",
    "dayjs('2025-01-01');",
  ],
  [
    ["dayjs.duration('1d');", "invalidIsoDuration"],
    ["dayjs.duration('2 hours');", "invalidIsoDuration"],
    ["dayjs.duration('01:30:00');", "invalidIsoDuration"],
    ["dayjs.duration('P');", "invalidIsoDuration"],
    ["dayjs.duration('PT');", "invalidIsoDuration"],
    ["dayjs.duration('');", "invalidIsoDuration"],
    ["dayjs.duration({ date: 1 });", "invalidUnitKey"],
    ["dayjs.duration({ min: 5 });", "invalidUnitKey"],
    ["dayjs.duration({ sec: 10 });", "invalidUnitKey"],
    ["dayjs.duration({ quarter: 1 });", "invalidUnitKey"],
    ["dayjs.duration('P1D').add('5m');", "invalidIsoDuration"],
    ["dayjs.duration('P1D').subtract({ sec: 10 });", "invalidUnitKey"],
    ["dayjs(dayjs.duration(1, 'day'));", "durationAsDate"],
    ["dayjs.utc(dayjs.duration(1, 'day'));", "durationAsDate"],
    ["dayjs.tz(dayjs.duration(1, 'day'), 'UTC');", "durationAsDate"],
  ],
);

runTypedRule(
  "valid-duration-input",
  [
    "import dayjs from 'dayjs'; import type { Duration } from 'dayjs/plugin/duration'; export function f(dur: Duration) { return dur.add('PT1H'); }",
  ],
  [
    {
      code: "import dayjs from 'dayjs'; import type { Duration } from 'dayjs/plugin/duration'; export function f(dur: Duration) { return dayjs(dur); }",
      errors: [{ messageId: "durationAsDate" }],
    },
    {
      code: "import type { Duration } from 'dayjs/plugin/duration'; export function f(dur: Duration) { return dur.add('5m'); }",
      errors: [{ messageId: "invalidIsoDuration" }],
    },
  ],
);
