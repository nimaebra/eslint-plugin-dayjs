# dayjs/no-misplaced-strict-flag

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

A Spanish invoice import can reject valid month names when the locale is placed after the strict flag. The supported order is input, format, optional locale, then strictness.

## Incorrect

```js
import dayjs from "dayjs";
import "dayjs/locale/es";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const date = dayjs("15 enero 2018", "DD MMMM YYYY", true, "es");
```

## Correct

```js
import dayjs from "dayjs";
import "dayjs/locale/es";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

const date = dayjs("15 enero 2018", "DD MMMM YYYY", "es", true);
```

## Detection boundaries

Checks `dayjs()` and `dayjs.utc()` with a known boolean in the format slot, or a known format and a boolean followed by a nonempty string. Supports static format strings and array literals, including const aliases. Spreads, unknown overloads and the timezone parser are skipped. The rule assumes CustomParseFormat is installed and does not register locales.

[Day.js reference](https://day.js.org/docs/en/parse/string-format) · [All rules](../../README.md#rules)
