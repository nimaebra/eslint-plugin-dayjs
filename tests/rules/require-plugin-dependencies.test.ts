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
    {
      code: "import dayjs from 'dayjs'; import weekOfYear from 'dayjs/plugin/weekOfYear'; import weekYear from 'dayjs/plugin/weekYear'; dayjs.extend(weekOfYear); dayjs.extend(weekYear);",
    },
    {
      code: "import dayjs from 'dayjs'; import isLeapYear from 'dayjs/plugin/isLeapYear'; import isoWeeksInYear from 'dayjs/plugin/isoWeeksInYear'; dayjs.extend(isLeapYear); dayjs.extend(isoWeeksInYear);",
    },
    {
      code: "import dayjs from 'dayjs'; import duration from 'dayjs/plugin/duration'; import relativeTime from 'dayjs/plugin/relativeTime'; dayjs.extend(duration); dayjs.extend(relativeTime); dayjs.duration(1, 'day').humanize();",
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
    {
      code: "import dayjs from 'dayjs'; import weekYear from 'dayjs/plugin/weekYear'; dayjs.extend(weekYear);",
      errors: [{ messageId: "missingPluginDependency" }],
    },
    {
      code: "import dayjs from 'dayjs'; import isoWeeksInYear from 'dayjs/plugin/isoWeeksInYear'; dayjs.extend(isoWeeksInYear);",
      errors: [{ messageId: "missingPluginDependency" }],
    },
    {
      code: "import dayjs from 'dayjs'; import duration from 'dayjs/plugin/duration'; dayjs.extend(duration); dayjs.duration(1, 'day').humanize();",
      errors: [{ messageId: "missingPluginDependency" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.duration(1, 'day').humanize();",
      settings: { dayjs: { plugins: ["duration"] } },
      errors: [{ messageId: "missingPluginDependency" }],
    },
  ],
);
