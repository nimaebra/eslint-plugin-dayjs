import { runRule, runTypedRule } from "../helper";

runRule(
  "valid-format-tokens",
  [
    "d.format('YYYY-MM-DD');",
    "d.format('YYYY-MM-DDTHH:mm:ssZ');",
    "d.format('YYYY-MM-DDTHH:mm:ss.SSSZ');",
    "d.format('YYYY-MM-DD [at] HH:mm');",
    "d.format('YYYY-MM-DD h:mm A');",
    "d.format('hh:mm a');",
    "d.format('HH:mm:ss');",
    "d.format('HHmm');",
    "d.format('YYYYMMDD');",
    "d.format('ddd, MMM D, YYYY');",
    "d.format('dddd');",
    "d.format('dd');",
    "d.format('DD/MM/YYYY');",
    "d.format('MMMM D, YYYY [on] dddd');",
    "d.format();",
    "d.format(fmt);",
    "d.format(`${fmt}`);",
    "dayjs.duration(1, 'hour').format('HH:mm:ss');",
    "dayjs.duration(1, 'day').format('DD:HH:mm');",
    {
      code: "import dayjs from 'dayjs'; import adv from 'dayjs/plugin/advancedFormat'; dayjs.extend(adv); dayjs().format('Do MMM YYYY z');",
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().format('LL');",
      settings: { dayjs: { plugins: ["localizedFormat"] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs('2025-01-01', 'YYYY-MM-DD');",
    },
  ],
  [
    ["d.format('yyyy-MM-DD');", "lowercaseYear"],
    ["d.format('yy-MM-DD');", "lowercaseYear"],
    ["d.format('yyyyMMdd');", "lowercaseYear"],
    ["d.format('Y-MM-DD');", "singleUppercaseYear"],
    ["d.format('YYYY-MM-dd');", "weekdayAsDate"],
    ["d.format('dd/MM/YYYY');", "weekdayAsDate"],
    ["d.format('YYYY-mm-DD');", "minuteAsMonth"],
    ["d.format('DD/mm/YYYY');", "minuteAsMonth"],
    ["d.format('HH:MM');", "monthAsMinute"],
    ["d.format('hh:MM:ss A');", "monthAsMinute"],
    ["d.format('HH:mm:SS');", "uppercaseSeconds"],
    ["d.format('HH:mm:ss.sss');", "lowercaseMilliseconds"],
    ["d.format(`YYYY-mm-DD`);", "minuteAsMonth"],
    ["dayjs.duration(90, 'minute').format('HH:MM');", "monthAsMinute"],
    ["d.format('YYYY-MM-DD hh:mm');", "twelveHourNoMeridiem"],
    ["d.format('h:mm');", "twelveHourNoMeridiem"],
    ["d.format('YYYY-MM-DD at HH:mm');", "unescapedText"],
    ["d.format('h:mm am');", "unescapedText"],
    ["dayjs(input, 'YYYY-mm-DD');", "minuteAsMonth"],
    ["dayjs.utc(input, ['YYYY-MM-DD', 'dd/MM/YYYY']);", "weekdayAsDate"],
    ["dayjs.tz(input, 'HH:MM', 'UTC');", "monthAsMinute"],
    {
      code: "import dayjs from 'dayjs'; dayjs().format('Do MMM YYYY');",
      errors: [{ messageId: "missingPluginToken" }],
      settings: { dayjs: { plugins: [] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().format('LL');",
      errors: [{ messageId: "missingPluginToken" }],
      settings: { dayjs: { plugins: [] } },
    },
  ],
);

runTypedRule(
  "valid-format-tokens",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.format('YYYY-MM-DD [at] HH:mm'); }",
    "import dayjs from 'dayjs'; import adv from 'dayjs/plugin/advancedFormat'; dayjs.extend(adv); export const s = dayjs().format('Do MMM');",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.format('yyyy-MM-dd'); }",
      errors: [{ messageId: "lowercaseYear" }, { messageId: "weekdayAsDate" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.format('HH:MM'); }",
      errors: [{ messageId: "monthAsMinute" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d?.format('HH:mm:SS'); }",
      errors: [{ messageId: "uppercaseSeconds" }],
    },
  ],
);
