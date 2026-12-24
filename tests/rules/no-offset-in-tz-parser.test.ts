import { runRule, runTypedRule } from "../helper";

runRule(
  "no-offset-in-tz-parser",
  [
    "dayjs.tz('2025-01-01 09:00','Europe/Paris');",
    "dayjs.tz('2025-01-01','UTC'); dayjs.tz(0,zone);",
    "dayjs('2025-01-01T10:00:00Z').tz(zone); d.tz(zone,true);",
    "dayjs.tz('2025-01-01T10:00Z','YYYY-MM-DDTHH:mm[Z]',zone);",
    "dayjs.tz('2025-01-15T12:00Z','UTC'); dayjs.tz('2025-01-15T12:00+0530','Etc/GMT');",
    "dayjs.tz(input,zone); dayjs.tz('2025-01-01T10:00Z');",
    "dayjs.tz(new Date(),zone); other.tz('2025-01-01T10:00Z',zone);",
    "dayjs.tz('2025-01-01T10:00Z',...args);",
    "dayjs.tz(d.toISOString(), 'UTC');",
  ],
  [
    ["dayjs.tz('2025-01-15T12:00:00Z','America/New_York');", "offset"],
    ["dayjs.tz('2025-01-15T12:00+05:30',zone);", "offset"],
    ["dayjs.tz('2025-01-15 12:00:00.123-0800',zone);", "offset"],
    ["const s='2025-01-15T12:00Z';dayjs['tz'](s,zone);", "offset"],
    ["dayjs.tz(`2025-01-15T12:00:00.999Z`,zone);", "offset"],
    ["dayjs.tz(d.toISOString(), 'America/New_York');", "offset"],
    ["dayjs.tz(d.toJSON(), 'Europe/Paris');", "offset"],
    ["dayjs.tz(new Date().toISOString(), 'America/New_York');", "offset"],
  ],
);

runTypedRule(
  "no-offset-in-tz-parser",
  [
    "import dayjs from 'dayjs'; import utc from 'dayjs/plugin/utc'; import tz from 'dayjs/plugin/timezone'; dayjs.extend(utc); dayjs.extend(tz); export const x = (dt: Date) => dayjs(dt.toISOString()).tz('America/New_York');",
  ],
  [
    {
      code: "import dayjs from 'dayjs'; import utc from 'dayjs/plugin/utc'; import tz from 'dayjs/plugin/timezone'; dayjs.extend(utc); dayjs.extend(tz); export const x = (dt: Date) => dayjs.tz(dt.toISOString(), 'America/New_York');",
      errors: [{ messageId: "offset" }],
    },
  ],
);
