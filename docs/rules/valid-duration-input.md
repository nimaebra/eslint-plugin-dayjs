# dayjs/valid-duration-input

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Passing a non-ISO string like `dayjs.duration("1d")` or an unsupported object key like `dayjs.duration({ date: 1 })` compiles cleanly in TypeScript and silently evaluates to `NaN`. Passing a `Duration` object directly into `dayjs(dur)` coerces it to milliseconds since the Unix epoch instead of a calendar date.

## Incorrect

```js
import dayjs from "dayjs";
const dur = dayjs.duration("1d");
```

## Correct

```js
import dayjs from "dayjs";
const dur = dayjs.duration("P1D");
```

## Detection boundaries

Checks:

- Single-argument `dayjs.duration(str)`, `dur.add(str)`, and `dur.subtract(str)` strings against Day.js's ISO 8601 duration parser (and requires at least one digit, rejecting bare `"P"`, `"PT"`, or `""`).
- Static property keys in object literals passed to single-argument `dayjs.duration({...})`, `dur.add({...})`, and `dur.subtract({...})` against supported Duration units (rejecting `date`, `dates`, `D`, `quarter`, `min`, `sec`, etc.).
- `Duration` expressions passed as the first argument to `dayjs()`, `dayjs.utc()`, or `dayjs.tz()`.

[Day.js reference](https://day.js.org/docs/en/durations/creating) · [All rules](../../README.md#rules)
