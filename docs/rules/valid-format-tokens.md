# dayjs/valid-format-tokens

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Day.js format tokens differ from Java, `date-fns`, and common intuition. Writing `"yyyy-MM-dd"` outputs `"yyyy-03-Sa"` because `yyyy` is not a token and `dd` is the two-letter weekday name. Swapping `MM` and `mm`, writing `HH:mm:SS` or `ss.sss`, or leaving prose unescaped silently produces corrupted output.

## Incorrect

```js
import dayjs from "dayjs";
const label = dayjs().format("YYYY-mm-DD");
```

## Correct

```js
import dayjs from "dayjs";
const label = dayjs().format("YYYY-MM-DD [at] HH:mm");
```

## Detection boundaries

Checks static format strings in `d.format()`, `dur.format()`, `dayjs(input, fmt)`, `dayjs.utc(input, fmt)`, and 3-argument `dayjs.tz(input, fmt, zone)` (including arrays of formats). Skips dynamic strings and text wrapped in `[...]`.

Flags:

- Lowercase `yyyy` / `yy` and standalone uppercase `Y` year tokens (use `YYYY` / `YY`).
- `dd` in date contexts where `DD` (day of month) was intended.
- `mm` in date contexts (use `MM`) and `MM` in time contexts (use `mm`).
- Uppercase `SS` in time contexts (use `ss`) and lowercase `sss` (use `SSS`).
- 12-hour `h` / `hh` without `a` / `A` meridiem (or 24-hour `H` / `HH`).
- Unescaped alphabetic words of length 2+ containing active Day.js token letters (single ISO separator `T` is allowed).
- `advancedFormat` (`Do`, `Q`, `X`, `x`, `k`, `kk`, `z`, `zzz`) and `localizedFormat` (`L`–`LLLL`, `l`–`llll`, `LT`, `LTS`) tokens when plugin info is known (via TypeScript `TypeChecker` or `settings.dayjs.plugins`) and the plugin is not registered.

[Day.js reference](https://day.js.org/docs/en/display/format) · [All rules](../../README.md#rules)
