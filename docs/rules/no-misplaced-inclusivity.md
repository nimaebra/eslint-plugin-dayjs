# dayjs/no-misplaced-inclusivity

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

The isBetween plugin expects a unit in position three and endpoint brackets in position four. Passing brackets as the unit can silently exclude a coupon's first valid instant.

## Incorrect

```js
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
dayjs.extend(isBetween);
const active = dayjs().isBetween(start, end, "[)");
```

## Correct

```js
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
dayjs.extend(isBetween);
const active = dayjs().isBetween(start, end, "millisecond", "[)");
```

## Detection boundaries

Detects the four literal bracket pairs [], [), (] and () in argument three, including const aliases. Choose day granularity instead if the contract uses whole calendar dates. Unknown values and indeterminate spread positions are ignored. The rule does not require explicit inclusivity.

[Day.js reference](https://day.js.org/docs/en/plugin/is-between) · [All rules](../../README.md#rules)
