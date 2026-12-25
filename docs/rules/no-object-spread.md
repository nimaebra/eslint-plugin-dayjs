# dayjs/no-object-spread

Enabled as an error in `recommended`, `recommended-type-checked`, and `recommended-js`. No options or automatic fixes.

Spreading or calling `Object.assign()` on a `Dayjs` or `Duration` instance compiles cleanly in TypeScript, strips all prototype methods (such as `.format()` and `.add()`), and exposes private internal fields like `$L`, `$d`, `$y`, `$M`, `$D`, and `$isDayjsObject`.

## Incorrect

```js
import dayjs from "dayjs";
const copy = { ...dayjs() };
```

## Correct

```js
import dayjs from "dayjs";
const copy = dayjs().clone();
```

## Detection boundaries

Flags:

- `ObjectExpression` spread elements (`{ ...d }`, `{ ...dur }`).
- `Object.assign(...)` calls where any argument (target or source) is a `Dayjs` or `Duration` instance.

Plain objects and unshadowed variables are unaffected. Shadowed `Object` identifiers are ignored.

[Day.js reference](https://day.js.org/docs/en/parse/dayjs-clone) · [All rules](../../README.md#rules)
