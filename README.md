# eslint-plugin-dayjs

[![npm version](https://img.shields.io/npm/v/eslint-plugin-dayjs)](https://www.npmjs.com/package/eslint-plugin-dayjs)
[![npm downloads](https://img.shields.io/npm/dm/eslint-plugin-dayjs)](https://www.npmjs.com/package/eslint-plugin-dayjs)
[![CI](https://github.com/nimaebra/eslint-plugin-dayjs/actions/workflows/ci.yml/badge.svg)](https://github.com/nimaebra/eslint-plugin-dayjs/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/node/v/eslint-plugin-dayjs)](https://www.npmjs.com/package/eslint-plugin-dayjs)
[![ESLint 9 and 10](https://img.shields.io/badge/ESLint-9%20%7C%2010-4b32c3)](https://eslint.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/eslint-plugin-dayjs)
[![MIT license](https://img.shields.io/badge/license-MIT-18794e)](https://github.com/nimaebra/eslint-plugin-dayjs/blob/main/LICENSE)

Catch real-world [Day.js](https://day.js.org/) bugs in **TypeScript** and **JavaScript** before they reach production. Written in TypeScript with **zero runtime dependencies**, a 3-layer analyzer (TypeScript `TypeChecker` → TS AST annotations → scope tracker), and clean preset separation so TypeScript projects get zero duplicate compiler noise.

```ts
import dayjs from "dayjs";

export function formatExpiry(start: dayjs.Dayjs) {
  start.add(7, "D"); // dayjs/no-ignored-return-value + dayjs/valid-unit
  return start.format("yyyy-MM-dd"); // dayjs/valid-format-tokens
}
```

## Quick start

```sh
pnpm add -D eslint eslint-plugin-dayjs
# or
npm install --save-dev eslint eslint-plugin-dayjs
```

Choose the preset that matches your project in `eslint.config.ts` / `eslint.config.mjs`:

### TypeScript (default — zero overlap with `tsc --strict`)

```js
import parser from "@typescript-eslint/parser";
import dayjs from "eslint-plugin-dayjs";

export default [
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: { parser },
  },
  dayjs.configs.recommended,
];
```

### TypeScript with type checking (recommended for full accuracy)

```js
import parser from "@typescript-eslint/parser";
import dayjs from "eslint-plugin-dayjs";

export default [
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: {
      parser,
      parserOptions: { projectService: true },
    },
  },
  dayjs.configs["recommended-type-checked"], // alias: dayjs.configs.recommendedTypeChecked
];
```

### Plain JavaScript

```js
import dayjs from "eslint-plugin-dayjs";

export default [
  dayjs.configs["recommended-js"], // alias: dayjs.configs.recommendedJs
];
```

**Compatibility** · ESLint 9 or 10 with flat config. Node.js `^20.19.0 || ^22.13.0 || >=24`.

## Presets

| Preset                                                | Rules | Audience                                                                                                                                            |
| ----------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recommended`                                         | 16    | TypeScript projects (no duplicate `tsc --strict` rules). Upgrades automatically when `TypeChecker` is configured.                                   |
| `recommended-type-checked` (`recommendedTypeChecked`) | 19    | TypeScript projects with `projectService: true` or `project`. Adds `no-nullable-input`, `require-custom-parse-format`, and `require-locale-import`. |
| `recommended-js` (`recommendedJs`)                    | 24    | Plain JavaScript projects. Adds 8 type-guard rules that `tsc` already handles in TypeScript.                                                        |

## Rules

### Core semantic rules (`recommended`)

Real bugs that `tsc --strict` cannot catch.

| Rule                                                                     | Example flagged                    | Why it matters                                                                                                                                                                        |
| ------------------------------------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [valid-format-tokens](docs/rules/valid-format-tokens.md)                 | `d.format("yyyy-MM-dd")`           | Catches `yyyy`/`yy`/`Y`, `dd` as day-of-month, `MM`/`mm` swaps, `SS`/`sss` mistakes, missing AM/PM, unescaped text, and missing format plugin tokens (including `Duration.format()`). |
| [no-ambiguous-date-input](docs/rules/no-ambiguous-date-input.md)         | `dayjs(2025)`                      | Numeric years parse as ms since 1970; numeric epoch strings fail; `""`, `null`, and `NaN` are always invalid.                                                                         |
| [valid-component-range](docs/rules/valid-component-range.md)             | `d.month(12)`                      | Catches out-of-range setters across `month`, `date`, `day`, `hour`, `minute`, `second`, `millisecond`, `weekday`, `isoWeekday`, `quarter`, and `dayOfYear`.                           |
| [require-plugin-dependencies](docs/rules/require-plugin-dependencies.md) | `dayjs.extend(timezone)`           | Enforces `timezone`→`utc`, `weekYear`→`weekOfYear`, `isoWeeksInYear`→`isLeapYear`, and `duration.humanize()`→`relativeTime`.                                                          |
| [valid-unit](docs/rules/valid-unit.md)                                   | `d.add(1, "D")`                    | Catches Day.js `.d.ts` bugs (`"D"` / `"date"` in `add`/`subtract`/`diff`/`duration`) and missing unit plugins.                                                                        |
| [no-ignored-return-value](docs/rules/no-ignored-return-value.md)         | `d.add(7, "day");`                 | Catches discarded `Dayjs` and `Duration` updates, including infinite `for`-loop updates and `void`.                                                                                   |
| [no-epoch-unit-mismatch](docs/rules/no-epoch-unit-mismatch.md)           | `dayjs.unix(Date.now())`           | Prevents mixing seconds and ms across `Date.now()`, `getTime()`, `Date.parse()`, `+new Date()`, and 10/13-digit literals.                                                             |
| [no-fresh-instance-equality](docs/rules/no-fresh-instance-equality.md)   | `d === d.add(1, "day")`            | Compares identity of distinct Day.js instances instead of calling `.isSame()`.                                                                                                        |
| [no-offset-in-tz-parser](docs/rules/no-offset-in-tz-parser.md)           | `dayjs.tz(dt.toISOString(), zone)` | Risks shifting an explicit instant instead of converting with `dayjs(input).tz(zone)`.                                                                                                |
| [no-truthy-date-validation](docs/rules/no-truthy-date-validation.md)     | `if (dayjs(input)) save()`         | Non-nullable Day.js instances are always truthy even when invalid.                                                                                                                    |
| [no-diff-unit-as-input](docs/rules/no-diff-unit-as-input.md)             | `d.diff("day")`                    | Parses a unit name as the comparison date.                                                                                                                                            |
| [no-detached-date-mutation](docs/rules/no-detached-date-mutation.md)     | `d.toDate().setHours(0)`           | Mutates a temporary `Date` copy and discards it (including `void`, `for` updates, and sequences).                                                                                     |
| [valid-timezone](docs/rules/valid-timezone.md)                           | `dayjs.tz(s, "America/NewYork")`   | Catches invalid IANA timezone strings that throw `RangeError` at runtime.                                                                                                             |
| [valid-utc-offset](docs/rules/valid-utc-offset.md)                       | `d.utcOffset("UTC+5")`             | Catches malformed offset strings silently ignored by Day.js and out-of-range numeric offsets like `3600`.                                                                             |
| [valid-duration-input](docs/rules/valid-duration-input.md)               | `dayjs.duration("1d")`             | Catches non-ISO duration strings, invalid object keys (`{ date: 1 }`), and `dayjs(duration)` coercion to 1970.                                                                        |
| [no-object-spread](docs/rules/no-object-spread.md)                       | `{ ...d }`                         | Prevents stripping prototype methods and leaking internal `$` properties instead of calling `.clone()`.                                                                               |

### Type-checked rules (`recommended-type-checked`)

| Rule                                                                     | Example flagged          | Why it matters                                                                          |
| ------------------------------------------------------------------------ | ------------------------ | --------------------------------------------------------------------------------------- |
| [no-nullable-input](docs/rules/no-nullable-input.md)                     | `dayjs(maybeStr)`        | `undefined` silently becomes **now**; `null` silently becomes **Invalid Date**.         |
| [require-custom-parse-format](docs/rules/require-custom-parse-format.md) | `dayjs(s, "DD/MM/YYYY")` | Format strings are silently ignored without `customParseFormat`.                        |
| [require-locale-import](docs/rules/require-locale-import.md)             | `d.locale("fr")`         | Unloaded locales silently fall back to English without importing `dayjs/locale/<name>`. |

### JavaScript type-guard rules (`recommended-js`)

Kept out of TypeScript's `recommended` preset because `tsc --strict` already enforces them.

| Rule                                                                       | Example flagged                  | Why it matters                                      |
| -------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------- |
| [no-is-valid-arguments](docs/rules/no-is-valid-arguments.md)               | `dayjs().isValid(input)`         | Checks the current date and ignores the input.      |
| [no-reversed-arguments](docs/rules/no-reversed-arguments.md)               | `d.subtract("days", 2)`          | Puts the unit before the amount.                    |
| [no-misplaced-inclusivity](docs/rules/no-misplaced-inclusivity.md)         | `d.isBetween(a, b, "[]")`        | Puts endpoint brackets in the granularity slot.     |
| [valid-is-between-inclusivity](docs/rules/valid-is-between-inclusivity.md) | `d.isBetween(a, b, "day", "xx")` | Uses an invalid endpoint policy.                    |
| [no-method-as-condition](docs/rules/no-method-as-condition.md)             | `if (d.isValid) save()`          | Tests the function reference instead of calling it. |
| [no-native-date-method](docs/rules/no-native-date-method.md)               | `d.getTime()`                    | Calls a native `Date` method on a Day.js wrapper.   |
| [no-misplaced-strict-flag](docs/rules/no-misplaced-strict-flag.md)         | `dayjs(s, fmt, true, "es")`      | Puts strict mode before the locale.                 |
| [no-string-strict-flag](docs/rules/no-string-strict-flag.md)               | `dayjs(s, "YYYY", "true")`       | Passes text where strict parsing expects a boolean. |

### Opt-in rules

| Rule                                                               | Example flagged          | Why it matters                                                                             |
| ------------------------------------------------------------------ | ------------------------ | ------------------------------------------------------------------------------------------ |
| [no-global-state-mutation](docs/rules/no-global-state-mutation.md) | `dayjs.locale("fr")`     | Prevents cross-request global locale/timezone mutation in SSR and Node.js servers.         |
| [require-strict-parsing](docs/rules/require-strict-parsing.md)     | `dayjs(s, "YYYY-MM-DD")` | Prevents silent rollover of invalid calendar dates (e.g. `"2025-02-30"` → `"2025-03-02"`). |

## Settings

```js
import dayjs from "eslint-plugin-dayjs";

export default [
  dayjs.configs.recommended,
  {
    settings: {
      dayjs: {
        importSources: ["@/lib/time"],
        mutable: false,
        plugins: ["utc", "timezone", "customParseFormat"],
        locales: ["en", "fr", "es"],
      },
    },
  },
];
```

| Setting         | Default     | Effect                                                                                                                        |
| --------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `importSources` | `[]`        | Additional modules whose default export behaves like the Day.js factory (optional when `TypeChecker` is enabled).             |
| `mutable`       | `false`     | Set to `true` to suppress `no-ignored-return-value` for projects using BadMutable.                                            |
| `plugins`       | `undefined` | Explicit list of registered Day.js plugins. When omitted, plugins are auto-detected from the TypeScript program if available. |
| `locales`       | `undefined` | Explicit list of imported Day.js locales. When omitted, locales are auto-detected from the TypeScript program if available.   |

## How the 3-layer analyzer works

1. **TypeScript `TypeChecker`** (automatic when `projectService: true` or `project` is set) — resolves `Dayjs`, `Duration`, `Date`, union nullability, function parameters, React props, helper returns, loaded plugins, and loaded locales across files with zero runtime dependencies.
2. **TypeScript AST annotations** (fast syntactic-only TS configs) — reads explicit parameter and variable annotations like `d: Dayjs`.
3. **Scope-aware syntactic tracker** (plain JS and unannotated TS) — follows `dayjs` / `dayjs/esm` / `importSources`, CommonJS `require`, `const` and consistently-typed `let` bindings, chains, `dayjs.duration()`, and `Date` expressions.

## Contributing

See the [contributor guide](https://github.com/nimaebra/eslint-plugin-dayjs/blob/main/CONTRIBUTING.md) to run checks or propose a rule.

Independent community project. Released under the [MIT license](LICENSE).
