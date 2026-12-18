# dayjs/no-offset-in-tz-parser

Enabled as an error in the recommended preset. No options or automatic fixes.

An API timestamp with `Z` or a numeric offset already specifies an instant. The static zone parser can interpret it as wall time. On Day.js 1.11.23 the first example shows noon in New York. The second preserves the instant and shows 07:00.

## Incorrect

```js
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const receipt = dayjs.tz("2025-01-15T12:00:00Z", "America/New_York");
```

## Correct

```js
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const receipt = dayjs("2025-01-15T12:00:00Z").tz("America/New_York");
```

## Detection boundaries

Checks two-argument static `dayjs.tz(input, zone)` calls when the input is a static ISO-style date and time ending in Z, ±HH:mm or ±HHmm. Skips known UTC/GMT targets, zone-free wall times, dynamic timestamps, custom-format overloads and instance conversions. The rule recognizes the shape of the timestamp without consulting the host's timezone database. A dynamic target zone can still resolve to UTC.

For a **local appointment** without an offset, `dayjs.tz("2025-01-15 12:00", "America/New_York")` is appropriate.

[Day.js reference](https://day.js.org/docs/en/plugin/timezone) · [All rules](../../README.md#rules)
