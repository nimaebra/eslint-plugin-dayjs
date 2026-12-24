# dayjs/no-native-date-method

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

A migration from native dates can leave methods that throw at runtime. For example, an event sorter can read an epoch timestamp with `valueOf()`.

## Incorrect

```js
import dayjs from "dayjs";

const timestamp = dayjs(event.start).getTime();
```

## Correct

```js
import dayjs from "dayjs";

const timestamp = dayjs(event.start).valueOf();
```

## Detection boundaries

Checks direct calls to native-only getters, setters and date formatting methods on known Day.js instances. Shared methods such as `toISOString()` are valid. Optional calls like `d.getTime?.()` and unknown receivers are skipped.

Use `d.day()` for weekday and `d.date()` for day of month. For native operations, keep the copy from `d.toDate()`. Native timezone offsets have the opposite sign from Day.js offsets, so substituting names automatically would be unsafe.

[Day.js reference](https://day.js.org/docs/en/display/as-javascript-date) · [All rules](../../README.md#rules)
