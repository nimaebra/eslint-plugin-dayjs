import { runRule } from "../helper";

runRule(
  "no-ambiguous-date-input",
  [
    "dayjs();",
    "dayjs(0);",
    "dayjs(86400000);",
    "dayjs('2025');",
    "dayjs('2025-01-15');",
    "dayjs(new Date());",
    "dayjs(input);",
    "dayjs.unix(1700000000);",
    "dayjs(1700000000000);",
    "dayjs.tz('2025-01-15', 'UTC');",
    "dayjs.tz(0, 'UTC');",
    "dayjs.tz(input, 'YYYY-MM-DD', 'UTC');",
  ],
  [
    ["dayjs(2025);", "yearNumber"],
    ["dayjs.utc(1999);", "yearNumber"],
    ["dayjs.tz(2026, 'UTC');", "yearNumber"],
    ["dayjs('1700000000000');", "numericString"],
    ["dayjs('1700000000');", "numericString"],
    ["dayjs('');", "emptyString"],
    ["dayjs.utc('');", "emptyString"],
    ["dayjs(null);", "nullInput"],
    ["dayjs.utc(null);", "nullInput"],
    ["dayjs.tz(null, 'UTC');", "nullInput"],
  ],
);
