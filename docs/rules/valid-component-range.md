# dayjs/valid-component-range

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Day.js months are 0-indexed (`0`–`11`), `day()` sets the day of the week (`0`–`6`), and `date()` sets the day of the month (`1`–`31`). Passing out-of-range literals like `month(12)`, `date(0)`, `hour(24)`, or `day(15)` silently rolls into an adjacent unit.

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

Checks static numeric literals (including negative literals) on direct setters (including plural aliases) and `d.set(unit, value)`:

- `month()` / `months()` / `set("month", n)`: `0`–`11`.
- `date()` / `dates()` / `set("date", n)`: `1`–`31`.
- `day()` / `days()` / `set("day", n)`: `0`–`6`.
- `hour()` / `hours()` / `set("hour", n)`: `0`–`23`.
- `minute()` / `minutes()` / `set("minute", n)`: `0`–`59`.
- `second()` / `seconds()` / `set("second", n)`: `0`–`59`.
- `millisecond()` / `milliseconds()` / `set("millisecond", n)`: `0`–`999`.
- `weekday()`: `0`–`6`.
- `isoWeekday()`: `1`–`7`.
- `quarter()` / `quarters()`: `1`–`4`.
- `dayOfYear()`: `1`–`366`.

[Day.js reference](https://day.js.org/docs/en/get-set/month) · [All rules](../../README.md#rules)
