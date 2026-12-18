# dayjs/no-truthy-date-validation

Enabled as an error in the recommended preset. No options or automatic fixes.

An invalid Day.js instance is still a truthy JavaScript object. A direct condition cannot establish that parsing succeeded.

## Incorrect

```js
import dayjs from "dayjs";
if (dayjs(input)) submit();
```

## Correct

```js
import dayjs from "dayjs";
if (dayjs(input).isValid()) submit();
```

## Detection boundaries

Checks direct calls returning known Day.js objects in if, loop and ternary tests, unary negation and the left operand of logical AND or OR. It skips variable truthiness checks, optional chain results and nullish coalescing. A valid parse can still normalize an overflow date. Use strict parsing when required.

[Day.js reference](https://day.js.org/docs/en/parse/is-valid) · [All rules](../../README.md#rules)
