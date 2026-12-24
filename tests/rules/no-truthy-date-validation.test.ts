import { runRule, runTypedRule } from "../helper";

runRule(
  "no-truthy-date-validation",
  [
    "if(d.isValid()) save(); if(!dayjs(raw).isValid()) fail();",
    "const x=raw && dayjs(raw); const y=dayjs(raw) ?? fallback;",
    "if (dayjs(raw).year()) submit();",
    "if (dayjs(raw).isBefore(d)) submit();",
    "if (d?.isValid()) submit();",
  ],
  [
    ["if(dayjs(raw)) save();", "truthy"],
    ["!dayjs(raw);", "truthy"],
    ["while(dayjs.utc(raw)) break;", "truthy"],
    ["dayjs(raw) ? a : b;", "truthy"],
    ["dayjs(raw) && submit();", "truthy"],
    ["if(d.add(1,'day')) save();", "truthy"],
    ["if(d) save();", "truthy"],
    ["!d;", "truthy"],
  ],
);

runTypedRule(
  "no-truthy-date-validation",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs | null) { if (d) return d.isValid(); return false; }",
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs | undefined) { if (d) return d.isValid(); return false; }",
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.isValid(); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { if (d) return 1; return 0; }",
      errors: [{ messageId: "truthy" }],
    },
    {
      code: "import dayjs from 'dayjs'; export function f(raw: string) { const x = dayjs(raw); return x ? 1 : 0; }",
      errors: [{ messageId: "truthy" }],
    },
  ],
);
