# dayjs/require-strict-parsing

Opt-in rule (not enabled in default presets). No options or automatic fixes.

Without strict mode enabled, Day.js accepts invalid calendar dates and partial matches — for example, `dayjs("2025-02-30", "YYYY-MM-DD")` silently rolls over to `2025-03-02` with `isValid() === true`. Passing `true` as the strict flag enforces exact calendar and format validation.

## Incorrect

```js
import dayjs from "dayjs";
const parsed = dayjs("2025-02-28", "YYYY-MM-DD");
```

## Correct

```js
import dayjs from "dayjs";
const parsed = dayjs("2025-02-28", "YYYY-MM-DD", true);
```

## Detection boundaries

Checks `dayjs(input, format, ...)` and `dayjs.utc(input, format, ...)` calls when the second argument is a format string, array, or static string expression. Flags omitted strict flags (2-arg calls, or 3-arg calls with a literal locale string) and explicit literal `false` values. Dynamic boolean variables are allowed.

[Day.js reference](https://day.js.org/docs/en/parse/string-format) · [All rules](../../README.md#rules)
