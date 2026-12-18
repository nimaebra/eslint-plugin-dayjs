# dayjs/no-fresh-instance-equality

Enabled as an error in the recommended preset. No options or automatic fixes.

Two wrappers for the same timestamp are different objects. A change detector that checks wrapper identity can report changes on every render.

## Incorrect

```js
import dayjs from "dayjs";
const changed = dayjs(before) !== dayjs(after);
```

## Correct

```js
import dayjs from "dayjs";
const changed = !dayjs(before).isSame(dayjs(after));
```

## Detection boundaries

Checks ==, !=, === and !== when both operands are recognized Day.js objects and at least one is a direct dayjs(), dayjs.utc(), dayjs.unix() or instance clone() call. Two variables may intentionally share identity. Ordering and null comparisons are ignored. Use isSame with an explicit unit for calendar-level equality.

[Day.js reference](https://day.js.org/docs/en/query/is-same) · [All rules](../../README.md#rules)
