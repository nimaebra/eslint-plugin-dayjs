# dayjs/valid-utc-offset

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

In `dayjs/plugin/utc`, malformed offset strings such as `"UTC+5"` or `"+5"` fail Day.js's `/[+-]\d\d(?::?\d\d)?/` check and silently return the instance unchanged. Numeric values with `|n| <= 16` are interpreted as hours, while larger values are interpreted as minutes — so passing seconds (`3600`) or milliseconds produces bogus offsets like `+60:00`.

## Incorrect

```js
import dayjs from "dayjs";
const d = dayjs("2025-01-15T12:00:00Z").utcOffset("UTC+5");
```

## Correct

```js
import dayjs from "dayjs";
const d = dayjs("2025-01-15T12:00:00Z").utcOffset("+05:00");
```

## Detection boundaries

Checks static string and numeric literals passed as the first argument to `d.utcOffset(offset, keepLocalTime?)`:

- Strings must match `±HH`, `±HHmm`, or `±HH:mm` within `-12:00` to `+14:00` with minutes `00`–`59`.
- Numbers must fall within `-12` to `14` (hours, when `|n| <= 16`) or `-720` to `840` (minutes, when `|n| > 16`).

Zero-argument getter calls (`d.utcOffset()`) and dynamic expressions are allowed.

[Day.js reference](https://day.js.org/docs/en/manipulate/utc-offset) · [All rules](../../README.md#rules)
