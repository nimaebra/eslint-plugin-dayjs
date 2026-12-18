# eslint-plugin-dayjs

[![CI](https://github.com/nimaebra/eslint-plugin-dayjs/actions/workflows/ci.yml/badge.svg)](https://github.com/nimaebra/eslint-plugin-dayjs/actions/workflows/ci.yml)
[![ESLint 9 and 10](https://img.shields.io/badge/ESLint-9%20%7C%2010-4b32c3)](https://eslint.org/)
[![MIT license](https://img.shields.io/badge/license-MIT-18794e)](https://github.com/nimaebra/eslint-plugin-dayjs/blob/main/LICENSE)

Catch [Day.js](https://day.js.org/) mistakes in JavaScript and TypeScript before they reach production. Eight rules check arithmetic, timestamps, comparisons and validation. Zero runtime dependencies.

One letter can turn a seven-day trial into a seven-millisecond trial.

```js
import dayjs from "dayjs";

const start = dayjs();
const expires = start.add(7, "D"); // dayjs/valid-unit
const correct = start.add(7, "day");
```

Day.js accepts `"D"` in `start.get("D")` for the day of the month. In `add()`, the same string falls back to milliseconds. The rule checks the unit against the method you called.

## Quick start

In a project that uses Day.js, install ESLint and the plugin.

```sh
npm install --save-dev eslint eslint-plugin-dayjs
```

Add the recommended preset to `eslint.config.mjs`.

```js
import dayjs from "eslint-plugin-dayjs";

export default [dayjs.configs.recommended];
```

Run `npx eslint .`. The preset enables all eight rules as errors. Rules report problems without rewriting your code.

**Compatibility** · ESLint 9 or 10 with flat config. Node.js `^20.19.0 || ^22.13.0 || >=24`. Use a supported Node LTS release for new projects.

<details>
<summary>CommonJS configuration</summary>

Use `eslint.config.cjs`.

```js
const dayjs = require("eslint-plugin-dayjs");

module.exports = [dayjs.configs.recommended];
```

</details>

<details>
<summary>TypeScript configuration</summary>

Keep your existing TypeScript parser configuration. If you have none, install `typescript` and `@typescript-eslint/parser` as development dependencies and use this flat config. The plugin works without type checking.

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

</details>

## Rules

Each guide includes a failing example, a correction and the limits of detection. In the examples below, `d` is a Day.js instance.

| Rule                                                                   | Example flagged            | Why it matters                                     |
| ---------------------------------------------------------------------- | -------------------------- | -------------------------------------------------- |
| [valid-unit](docs/rules/valid-unit.md)                                 | `d.add(1, "D")`            | Adds a millisecond when a day was likely intended. |
| [no-ignored-return-value](docs/rules/no-ignored-return-value.md)       | `d.add(7, "day");`         | Discards the updated date.                         |
| [no-epoch-unit-mismatch](docs/rules/no-epoch-unit-mismatch.md)         | `dayjs.unix(Date.now())`   | Passes milliseconds to a seconds API.              |
| [no-is-valid-arguments](docs/rules/no-is-valid-arguments.md)           | `dayjs().isValid(input)`   | Checks the current date and ignores the input.     |
| [no-reversed-arguments](docs/rules/no-reversed-arguments.md)           | `d.subtract("days", 2)`    | Puts the unit before the amount.                   |
| [no-fresh-instance-equality](docs/rules/no-fresh-instance-equality.md) | `d === dayjs(d)`           | Compares the identity of two separate objects.     |
| [no-misplaced-inclusivity](docs/rules/no-misplaced-inclusivity.md)     | `d.isBetween(a, b, "[]")`  | Puts endpoint brackets in the granularity slot.    |
| [no-truthy-date-validation](docs/rules/no-truthy-date-validation.md)   | `if (dayjs(input)) save()` | Even invalid Day.js objects are truthy.            |

## Configuration

To change a severity, place the override after the recommended preset.

```js
import dayjs from "eslint-plugin-dayjs";

export default [
  dayjs.configs.recommended,
  { rules: { "dayjs/no-ignored-return-value": "warn" } },
];
```

To select individual rules, register the plugin directly.

```js
import dayjs from "eslint-plugin-dayjs";

export default [
  {
    plugins: { dayjs },
    rules: {
      "dayjs/valid-unit": "error",
      "dayjs/no-epoch-unit-mismatch": "error",
    },
  },
];
```

### Shared wrappers and BadMutable

If your project re-exports a configured Day.js factory, include the exact import path in `settings.dayjs.importSources`. If your shared setup enables [BadMutable](https://day.js.org/docs/en/plugin/bad-mutable), set `mutable` to `true`.

```js
import dayjs from "eslint-plugin-dayjs";

export default [
  dayjs.configs.recommended,
  {
    settings: {
      dayjs: {
        importSources: ["@/lib/time"],
        mutable: false,
      },
    },
  },
];
```

| Setting         | Default | Effect                                                                          |
| --------------- | ------- | ------------------------------------------------------------------------------- |
| `importSources` | `[]`    | Additional modules whose default export behaves like the Day.js factory.        |
| `mutable`       | `false` | Set to `true` to suppress discarded-update warnings for files using BadMutable. |

### What the analyzer recognizes

The rules follow imports from `dayjs` and `dayjs/esm`, CommonJS calls, simple `const` aliases, recognized chains and TypeScript assertions. They respect scope, so a local variable named `dayjs` does not trigger a rule by name alone.

The analyzer skips most dynamic arguments, reassigned variables and unknown function parameters. It assumes standard Day.js 1.x behavior. It recognizes common extension units without checking whether you registered the corresponding plugins. Same-file BadMutable registration suppresses the ignored-result rule for that file.

## Contributing

See the [contributor guide](https://github.com/nimaebra/eslint-plugin-dayjs/blob/main/CONTRIBUTING.md) to run tests or propose a rule. For a false positive, please include a small reproducible example, your Day.js extensions and the expected diagnostic.

Independent community project. Released under the [MIT license](LICENSE).
