# dayjs/no-ambiguous-date-input

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Day.js treats a numeric year like `dayjs(2025)` as 2025 milliseconds after the Unix epoch (`1970-01-01T00:00:02.025Z`). Numeric epoch strings like `"1700000000000"` fail to parse as timestamps, while `""`, `null`, and `NaN` always produce an `Invalid Date`.

## Incorrect

```js
import dayjs from "dayjs";
const year = dayjs(2025);
```

## Correct

```js
import dayjs from "dayjs";
const year = dayjs("2025");
```

## Detection boundaries

Checks the first argument of `dayjs()`, `dayjs.utc()`, and `dayjs.tz()` (including 3-argument `dayjs.tz(input, format, zone)`):

- Integer literals from `1000` through `2999` (`0` and small offsets are allowed).
- Numeric-only 10- or 13-digit strings (`/^\d{10}$|^\d{13}$/`).
- Empty string literal `""`.
- Literal `null`.
- Global `NaN` and `Number.NaN`.

For non-literal expressions whose TypeScript type includes `null` or `undefined`, see [no-nullable-input](no-nullable-input.md).

[Day.js reference](https://day.js.org/docs/en/parse/parse) · [All rules](../../README.md#rules)
