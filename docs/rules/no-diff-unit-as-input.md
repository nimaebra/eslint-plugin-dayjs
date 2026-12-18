# dayjs/no-diff-unit-as-input

Enabled as an error in the recommended preset. No options or automatic fixes.

A countdown needs both an anchor and a unit. A lone unit string becomes the comparison date and can produce `NaN`.

## Incorrect

```js
import dayjs from "dayjs";

const remaining = dayjs(deadline).diff("day");
```

## Correct

```js
import dayjs from "dayjs";

const remaining = dayjs(deadline).diff(dayjs(), "day");
```

## Detection boundaries

Checks single static strings matching a supported diff unit, including aliases like `M` and `ms`, plural forms and simple const references. It leaves numeric timestamps, unknown inputs and valid single-date calls alone. With two arguments, [valid-unit](valid-unit.md) checks the second position. Whole-day differences truncate by default.

[Day.js reference](https://day.js.org/docs/en/display/difference) · [All rules](../../README.md#rules)
