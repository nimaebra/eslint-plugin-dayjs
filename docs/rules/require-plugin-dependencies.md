# dayjs/require-plugin-dependencies

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

The Day.js `timezone` plugin depends on `utc` at runtime. Extending `timezone` without also registering `utc` causes runtime errors or wrong timezone conversions.

## Incorrect

```js
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(timezone);
```

## Correct

```js
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);
```

## Detection boundaries

Flags:

- `dayjs.extend(timezone)` when `utc` is not extended in the same file, listed in `settings.dayjs.plugins`, or found in the TypeScript program.
- `settings.dayjs.plugins` entries that include `"timezone"` without `"utc"` (reported on `dayjs.extend(timezone)` or `dayjs.tz()`).

[Day.js reference](https://day.js.org/docs/en/plugin/timezone) · [All rules](../../README.md#rules)
