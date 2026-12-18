# dayjs/no-detached-date-mutation

Enabled as an error in the recommended preset. No options or automatic fixes.

The native Date returned by `toDate()` is a copy. Changing that copy does not update a scheduled reminder.

## Incorrect

```js
import dayjs from "dayjs";

const reminder = dayjs(input);
reminder.toDate().setHours(0, 0, 0, 0);
schedule(reminder);
```

## Correct

```js
import dayjs from "dayjs";

const reminder = dayjs(input).startOf("day");
schedule(reminder);
```

## Detection boundaries

Checks a native Date setter on a direct `toDate()` result in a standalone expression statement. Native setters return timestamps, so the rule skips results that are assigned, returned or passed elsewhere. A separate variable holding the native copy can legitimately be mutated. The example assumes local midnight is the desired time.

[Day.js reference](https://day.js.org/docs/en/display/as-javascript-date) · [All rules](../../README.md#rules)
