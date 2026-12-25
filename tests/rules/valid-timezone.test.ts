import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-timezone",
  [
    "dayjs.tz('2025-01-15', 'UTC');",
    "dayjs.tz('2025-01-15', 'America/New_York');",
    "dayjs.tz('2025-01-15', 'YYYY-MM-DD', 'Europe/London');",
    "d.tz('Asia/Tokyo');",
    "d.tz('UTC', true);",
    "d.tz(zone);",
    "d.tz();",
    "dayjs.tz.setDefault('America/Chicago');",
    "dayjs.tz.setDefault();",
    "dayjs.tz('2025-01-15', 'US/Eastern');",
    {
      code: "import dayjs from 'dayjs'; dayjs.tz('2025-01-15', 'UTC');",
      options: [{ disallowLegacyAliases: true }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.tz('2025-01-15', 'America/New_York');",
      options: [{ disallowLegacyAliases: true }],
    },
  ],
  [
    ["dayjs.tz('2025-01-15', 'America/NewYork');", "invalidTimezone"],
    ["dayjs.tz('2025-01-15', 'UTC+2');", "invalidTimezone"],
    ["dayjs.tz('2025-01-15', '');", "invalidTimezone"],
    ["dayjs.tz('2025-01-15', 'YYYY-MM-DD', 'Mars/Base');", "invalidTimezone"],
    ["d.tz('Invalid/Zone');", "invalidTimezone"],
    ["d.tz('UTC-5');", "invalidTimezone"],
    ["dayjs.tz.setDefault('Bad/Zone');", "invalidTimezone"],
    {
      code: "import dayjs from 'dayjs'; dayjs.tz('2025-01-15', 'US/Eastern');",
      options: [{ disallowLegacyAliases: true }],
      errors: [{ messageId: "legacyTimezone" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().tz('EST');",
      options: [{ disallowLegacyAliases: true }],
      errors: [{ messageId: "legacyTimezone" }],
    },
  ],
);

runTypedRule(
  "valid-timezone",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.tz('Europe/Paris'); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.tz('Europe/ParisTypo'); }",
      errors: [{ messageId: "invalidTimezone" }],
    },
  ],
);
