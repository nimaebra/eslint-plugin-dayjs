# dayjs/no-reversed-arguments

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

Legacy date code may place a unit first. Day.js expects the amount first in add and subtract, while set accepts the unit first.

## Incorrect

```js
import dayjs from "dayjs";
const expires = dayjs().subtract("days", 2);
```

## Correct

```js
import dayjs from "dayjs";
const expires = dayjs().subtract(2, "days");
const first = dayjs().set("date", 1);
```

## Detection boundaries

Matches exactly two arguments with a recognized unit and a known numeric literal, including signed numbers and simple const aliases. Reversed set calls are checked in the opposite direction. Object forms, durations, dynamic arguments and uncertain types are skipped.

[Day.js reference](https://day.js.org/docs/en/manipulate/subtract) · [All rules](../../README.md#rules)
