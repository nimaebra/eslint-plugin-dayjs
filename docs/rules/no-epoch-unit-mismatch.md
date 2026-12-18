# dayjs/no-epoch-unit-mismatch

Enabled as an error in the recommended preset. No options or automatic fixes.

Unix seconds passed to a millisecond constructor can place a modern transaction in 1970. Select the factory that matches the producing API.

## Incorrect

```js
import dayjs from "dayjs";
const seconds = dayjs(payment).unix();
const received = dayjs(seconds);
```

## Correct

```js
import dayjs from "dayjs";
const seconds = dayjs(payment).unix();
const received = dayjs.unix(seconds);
const now = dayjs(Date.now());
```

## Detection boundaries

Tracks .unix() into dayjs(), dayjs.utc() and dayjs.tz(), and Date.now() or Day.js .valueOf() into dayjs.unix(). It follows const aliases and skips scaled expressions and raw numeric literals. Keep in mind that .unix() discards subsecond precision.

[Day.js reference](https://day.js.org/docs/en/parse/unix-timestamp) · [All rules](../../README.md#rules)
