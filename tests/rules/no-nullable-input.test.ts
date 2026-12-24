import { runTypedRule } from "../helper";

runTypedRule(
  "no-nullable-input",
  [
    "import dayjs from 'dayjs'; export const a = dayjs();",
    "import dayjs from 'dayjs'; export const f = (s: string) => dayjs(s);",
    "import dayjs from 'dayjs'; export const f = (s: string | null) => s ? dayjs(s) : null;",
    "import dayjs from 'dayjs'; export const f = (s?: string) => s !== undefined ? dayjs(s) : dayjs();",
    // Literal null belongs to no-ambiguous-date-input.
    "import dayjs from 'dayjs'; export const a = dayjs(null);",
    {
      code: "import dayjs from 'dayjs'; export const f = (s?: string) => dayjs(s);",
      options: [{ allowUndefined: true }],
    },
    {
      code: "import dayjs from 'dayjs'; export const f = (s: string | null) => dayjs(s);",
      options: [{ allowNull: true }],
    },
  ],
  [
    {
      code: "import dayjs from 'dayjs'; export const f = (s?: string) => dayjs(s);",
      errors: [{ messageId: "nullableUndefined" }],
    },
    {
      code: "import dayjs from 'dayjs'; export const f = (s: string | null) => dayjs(s);",
      errors: [{ messageId: "nullableNull" }],
    },
    {
      code: "import dayjs from 'dayjs'; export const f = (s: string | null | undefined) => dayjs(s);",
      errors: [{ messageId: "nullableBoth" }],
    },
    {
      code: "import dayjs from 'dayjs'; export const a = dayjs(undefined);",
      errors: [{ messageId: "nullableUndefined" }],
    },
    {
      code: "import dayjs from 'dayjs'; import utc from 'dayjs/plugin/utc'; dayjs.extend(utc); export const f = (s?: string) => dayjs.utc(s);",
      errors: [{ messageId: "nullableUndefined" }],
    },
  ],
);
