# dayjs/valid-component-range

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Day.js months are 0-indexed (`0`–`11`) and `day()` sets the day of the week (`0`–`6`), not the day of the month (`1`–`31`). Passing `month(12)` or `day(15)` silently rolls into the next year or week.

## Incorrect

```js
import dayjs from "dayjs";
const d = dayjs().month(12);
```

## Correct

```js
import dayjs from "dayjs";
const d = dayjs().month(11);
```

## Detection boundaries

Checks static numeric literals (including negative literals) on:

- `d.month(n)` and `d.set("month", n)` outside `0`–`11`.
- `d.day(n)` and `d.set("day", n)` outside `0`–`6`.
- `d.quarter(n)` outside `1`–`4`.
- `d.isoWeekday(n)` outside `1`–`7`.

Intentionally allows `d.date(0)` (commonly used for the last day of the previous month) and `hour`/`minute`/`second` rollover.

[Day.js reference](https://day.js.org/docs/en/get-set/month) · [All rules](../../README.md#rules)
