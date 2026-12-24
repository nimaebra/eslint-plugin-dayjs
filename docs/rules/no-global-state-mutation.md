# dayjs/no-global-state-mutation

Opt-in rule (not enabled in default presets). No options or automatic fixes.

Calling `dayjs.locale("fr")` or `dayjs.tz.setDefault("America/New_York")` mutates process-wide state, which can cause cross-request race conditions in SSR and Node.js servers. Prefer instance-scoped `d.locale(...)` and explicit timezone arguments.

## Incorrect

```js
import dayjs from "dayjs";
dayjs.locale("fr");
```

## Correct

```js
import dayjs from "dayjs";
const label = dayjs().locale("fr").format("LLLL");
```

## Detection boundaries

Flags `dayjs.locale(...)` with at least one argument (the zero-argument getter `dayjs.locale()` is allowed) and `dayjs.tz.setDefault(...)`. Enable this rule explicitly for server-side or library code where global mutation is unwanted.

[Day.js reference](https://day.js.org/docs/en/i18n/changing-locale) · [All rules](../../README.md#rules)
