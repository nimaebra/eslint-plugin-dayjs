# dayjs/valid-is-between-inclusivity

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

A booking window often includes the arrival date and excludes the departure date. Invalid characters can cause Day.js to include an endpoint unintentionally.

## Incorrect

```js
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
dayjs.extend(isBetween);

const available = dayjs(input).isBetween(arrival, departure, "day", "xx");
```

## Correct

```js
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
dayjs.extend(isBetween);

const available = dayjs(input).isBetween(arrival, departure, "day", "[)");
```

## Detection boundaries

The fourth argument accepts `()` for neither endpoint, `[]` for both, `[)` for the start only and `(]` for the end only. An omitted argument defaults to `()`.

Checks constant strings, known numbers, boolean literals and arrays in the fourth slot. Unknown values and spread-dependent argument positions are skipped. [no-misplaced-inclusivity](no-misplaced-inclusivity.md) handles a bracket pair passed in position three.

[Day.js reference](https://day.js.org/docs/en/plugin/is-between) · [All rules](../../README.md#rules)
