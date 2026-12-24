# dayjs/require-custom-parse-format

Enabled as an error in `recommended-type-checked`. Also runs when `settings.dayjs.plugins` is configured. No options or automatic fixes.

Day.js declares format-string overloads in its core `index.d.ts` even when `customParseFormat` is never loaded. Without the plugin, `dayjs("01/02/2025", "DD/MM/YYYY")` silently ignores the format string and parses in the wrong order.

## Incorrect

```ts
import dayjs from "dayjs";
export const parsed = dayjs("01/02/2025", "DD/MM/YYYY");
```

## Correct

```ts
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);
export const parsed = dayjs("01/02/2025", "DD/MM/YYYY");
```

## Detection boundaries

Flags 2–4 argument `dayjs(input, format, ...)`, `dayjs.utc(input, format, ...)`, and 3-argument `dayjs.tz(input, format, zone)` when the format argument is a string or array of strings and `customParseFormat` is not registered. Only activates when plugin information is known (via TypeScript `TypeChecker` or `settings.dayjs.plugins`) so centralized setup files without type checking do not produce false positives.

[Day.js reference](https://day.js.org/docs/en/plugin/custom-parse-format) · [All rules](../../README.md#rules)
