# dayjs/no-string-strict-flag

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

A string from configuration can silently disable strict parsing. For example, the date below can roll into March instead of failing validation.

## Incorrect

```js
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const accepted = dayjs("2025-02-29", "YYYY-MM-DD", "true").isValid();
```

## Correct

```js
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const accepted = dayjs("2025-02-29", "YYYY-MM-DD", true).isValid();
```

## Detection boundaries

Checks the literal strings `"true"` and `"false"` in the last slot of a three- or four-argument `dayjs()` or `dayjs.utc()` call with a known format string or array. It follows simple const aliases. Spreads and dynamic values are skipped. A third-position string before a fourth boolean is treated as a locale. A boolean in the third slot followed by text belongs to [no-misplaced-strict-flag](no-misplaced-strict-flag.md).

Parse configuration explicitly. Calling `Boolean("false")` produces true.

[Day.js reference](https://day.js.org/docs/en/parse/string-format) · [All rules](../../README.md#rules)
