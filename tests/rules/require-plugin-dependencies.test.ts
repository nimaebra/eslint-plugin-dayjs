import { runRule } from "../helper";

runRule(
  "require-plugin-dependencies",
  [
    {
      code: "import dayjs from 'dayjs'; import utc from 'dayjs/plugin/utc'; import tz from 'dayjs/plugin/timezone'; dayjs.extend(utc); dayjs.extend(tz);",
    },
    {
      code: "import dayjs from 'dayjs'; import tz from 'dayjs/plugin/timezone'; dayjs.extend(tz);",
      settings: { dayjs: { plugins: ["utc", "timezone"] } },
    },
    {
      code: "import dayjs from 'dayjs'; import utc from 'dayjs/plugin/utc'; dayjs.extend(utc);",
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.tz('2025-01-01', 'UTC');",
    },
  ],
  [
    {
      code: "import dayjs from 'dayjs'; import tz from 'dayjs/plugin/timezone'; dayjs.extend(tz);",
      errors: [{ messageId: "missingUtcForTimezone" }],
    },
    {
      code: "const dayjs = require('dayjs'); dayjs.extend(require('dayjs/plugin/timezone'));",
      errors: [{ messageId: "missingUtcForTimezone" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.tz('2025-01-01', 'UTC');",
      settings: { dayjs: { plugins: ["timezone"] } },
      errors: [{ messageId: "missingUtcForTimezone" }],
    },
  ],
);
