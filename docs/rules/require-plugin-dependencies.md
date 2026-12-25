# dayjs/require-plugin-dependencies

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Several Day.js plugins depend on other plugins at runtime and throw `TypeError` or misbehave when their dependency is missing.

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

Checks:

- `timezone` requires `utc`.
- `weekYear` requires `weekOfYear` (otherwise throws `this.week is not a function`).
- `isoWeeksInYear` requires `isLeapYear` (otherwise throws `this.isLeapYear is not a function`).
- `duration.humanize()` requires `relativeTime` (otherwise throws `fromNow is not a function`) when plugin info is known or `duration` is extended in the same file.

Dependencies are satisfied when extended in the same file, listed in `settings.dayjs.plugins`, or found in the TypeScript program.

[Day.js reference](https://day.js.org/docs/en/plugin/timezone) · [All rules](../../README.md#rules)
