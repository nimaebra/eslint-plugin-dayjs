import { runRule, runTypedRule } from "../helper";

runRule(
  "require-locale-import",
  [
    {
      code: "import dayjs from 'dayjs'; dayjs().locale('en');",
      settings: { dayjs: { locales: [] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().locale('fr');",
      settings: { dayjs: { locales: ["fr"] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs().locale('zh-CN');",
      settings: { dayjs: { locales: ["zh-cn"] } },
    },
    {
      code: "import dayjs from 'dayjs'; import 'dayjs/locale/de'; dayjs().locale('de');",
      settings: { dayjs: { locales: [] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.locale('custom-loc', { name: 'custom-loc' }); dayjs().locale('custom-loc');",
      settings: { dayjs: { locales: [] } },
    },
    {
      // Without locale info (no TypeChecker and no settings.dayjs.locales), rule is a no-op.
      code: "import dayjs from 'dayjs'; dayjs().locale('fr');",
    },
  ],
  [
    {
      code: "import dayjs from 'dayjs'; dayjs().locale('fr');",
      settings: { dayjs: { locales: [] } },
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.locale('de');",
      settings: { dayjs: { locales: ["fr"] } },
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs('15 enero 2025', 'DD MMMM YYYY', 'es');",
      settings: { dayjs: { locales: [] } },
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.utc('15 enero 2025', 'DD MMMM YYYY', 'es', true);",
      settings: { dayjs: { locales: [] } },
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.duration(1, 'day').locale('ja');",
      settings: { dayjs: { locales: [] } },
      errors: [{ messageId: "missingLocale" }],
    },
  ],
);

runTypedRule(
  "require-locale-import",
  [
    "import dayjs from 'dayjs'; import 'dayjs/locale/fr'; export const s = dayjs().locale('fr').format('MMMM');",
    "import dayjs from 'dayjs'; export const s = dayjs().locale('en').format('MMMM');",
    "import dayjs from 'dayjs'; export const c = dayjs.locale('my-loc', { name: 'my-loc' });",
  ],
  [
    {
      code: "import dayjs from 'dayjs'; export const s = dayjs().locale('de').format('MMMM');",
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.locale('es'); }",
      errors: [{ messageId: "missingLocale" }],
    },
    {
      code: "import type { Duration } from 'dayjs/plugin/duration'; export function f(dur: Duration) { return dur.locale('ja'); }",
      errors: [{ messageId: "missingLocale" }],
    },
  ],
);
