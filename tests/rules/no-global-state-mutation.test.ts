import { runRule } from "../helper";

runRule(
  "no-global-state-mutation",
  [
    "dayjs.locale();",
    "d.locale('fr');",
    "d.locale();",
    "dayjs.tz('2025-01-01', 'UTC');",
    "d.tz('America/New_York');",
  ],
  [
    ["dayjs.locale('fr');", "globalLocale"],
    ["dayjs.locale('es', customLocale);", "globalLocale"],
    ["dayjs.tz.setDefault('America/New_York');", "globalTimezone"],
  ],
);
