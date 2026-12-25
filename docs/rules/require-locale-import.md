# dayjs/require-locale-import

Enabled as an error in `recommended-type-checked`. Requires TypeScript type checking (`projectService: true` or `project`) or explicit `settings.dayjs.locales`.

Calling `d.locale("fr")`, `dayjs.locale("de")`, or passing a locale to `dayjs(input, fmt, "es")` without importing `dayjs/locale/<name>` silently falls back to English (`"en"`).

## Incorrect

```ts
import dayjs from "dayjs";
export function formatFrench() {
  return dayjs().locale("fr").format("MMMM");
}
```

## Correct

```ts
import dayjs from "dayjs";
import "dayjs/locale/fr";
export function formatFrench() {
  return dayjs().locale("fr").format("MMMM");
}
```

## Detection boundaries

Checks static string locale arguments (case-insensitive) in:

- `d.locale(name)` and `dur.locale(name)`.
- Single-argument `dayjs.locale(name)` (2+ arguments define a custom locale and are allowed).
- `dayjs(input, fmt, name, strict?)` and `dayjs.utc(input, fmt, name, strict?)`.

`"en"` is always allowed, along with locales found in the TypeScript program, same-file `import`/`require`, same-file `dayjs.locale(name, definition)` calls, or `settings.dayjs.locales`.

[Day.js reference](https://day.js.org/docs/en/i18n/loading-into-nodejs) · [All rules](../../README.md#rules)
