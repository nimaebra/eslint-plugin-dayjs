# dayjs/no-ignored-return-value

Enabled as an error in the recommended preset. No options or automatic fixes.

Day.js transformations normally return a new instance. Dropping that result leaves a renewal deadline unchanged.

## Incorrect

```js
import dayjs from "dayjs";
const deadline = dayjs(input);
deadline.add(7, "day");
save(deadline);
```

## Correct

```js
import dayjs from "dayjs";
const deadline = dayjs(input);
save(deadline.add(7, "day"));
```

## Detection boundaries

Reports standalone expression statements ending in known transformations, including add, subtract, set, clone, startOf, endOf, utc, local, tz and recognized literal setters. Getter calls, unknown setter arguments, explicit void expressions and callbacks returning a value are skipped. A recognized BadMutable extension anywhere in the file suppresses this rule for the file. Use `settings.dayjs.mutable: true` for external setup.

[Day.js reference](https://day.js.org/docs/en/plugin/bad-mutable) · [All rules](../../README.md#rules)
