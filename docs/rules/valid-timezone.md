# dayjs/valid-timezone

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No automatic fixes.

Day.js timezone APIs accept arbitrary strings in TypeScript (`timezone?: string`), so typos like `"America/NewYork"` or invalid offsets like `"UTC+2"` compile cleanly and throw `RangeError: Invalid time zone specified` at runtime.

## Incorrect

```js
import dayjs from "dayjs";
const d = dayjs.tz("2025-01-15", "America/NewYork");
```

## Correct

```js
import dayjs from "dayjs";
const d = dayjs.tz("2025-01-15", "America/New_York");
```

## Options

```json
{
  "dayjs/valid-timezone": ["error", { "disallowLegacyAliases": false }]
}
```

When `disallowLegacyAliases` is `true`, non-canonical aliases (such as `"US/Eastern"`, `"EST"`, or `"PST"`) that are not in `Intl.supportedValuesOf("timeZone")` are also flagged. `"UTC"` is always allowed.

## Detection boundaries

Checks static string literals passed to `dayjs.tz(input, zone)`, `dayjs.tz(input, format, zone)`, `d.tz(zone, keepLocalTime?)`, and `dayjs.tz.setDefault(zone)`. Validates zones using the runtime's built-in `Intl.DateTimeFormat`.

[Day.js reference](https://day.js.org/docs/en/plugin/timezone) · [All rules](../../README.md#rules)
