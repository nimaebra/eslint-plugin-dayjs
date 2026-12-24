# dayjs/no-method-as-condition

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

An invalid date still has an `isValid` function. Testing the function reference lets malformed data through a form guard.

## Incorrect

```js
import dayjs from "dayjs";

const parsed = dayjs(input);
if (parsed.isValid) save(parsed);
```

## Correct

```js
import dayjs from "dayjs";

const parsed = dayjs(input);
if (parsed.isValid()) save(parsed);
```

## Detection boundaries

Checks references to the core predicates `isValid`, `isSame`, `isBefore` and `isAfter` in direct conditions, negation, and on the left of `&&` or `||`. Supply the intended comparison date when calling a comparison method.

The rule skips optional access, `typeof` checks, callback references and plugin methods that may be checked for availability. [no-truthy-date-validation](no-truthy-date-validation.md) covers testing the date object itself.

[Day.js reference](https://day.js.org/docs/en/parse/is-valid) · [All rules](../../README.md#rules)
