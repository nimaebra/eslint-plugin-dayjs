# dayjs/no-nullable-input

Enabled as an error in `recommended-type-checked`. Requires TypeScript type checking (`projectService: true` or `project`).

Passing `undefined` to `dayjs(input)` silently returns the current date and time, while passing `null` silently returns an `Invalid Date`. Guard nullable or optional values before parsing.

## Incorrect

```ts
import dayjs from "dayjs";
export function parse(input?: string) {
  return dayjs(input);
}
```

## Correct

```ts
import dayjs from "dayjs";
export function parse(input?: string) {
  return input ? dayjs(input) : null;
}
```

## Options

```json
{
  "dayjs/no-nullable-input": [
    "error",
    { "allowUndefined": false, "allowNull": false }
  ]
}
```

## Detection boundaries

Uses TypeScript's `TypeChecker` to inspect the first argument of `dayjs()`, `dayjs.utc()`, and `dayjs.tz()`. Zero-argument `dayjs()` is always allowed. Literal `null` is handled by [no-ambiguous-date-input](no-ambiguous-date-input.md). When no `TypeChecker` is available, this rule is a no-op.

[Day.js reference](https://day.js.org/docs/en/parse/parse) · [All rules](../../README.md#rules)
