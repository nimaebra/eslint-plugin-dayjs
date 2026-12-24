# dayjs/no-is-valid-arguments

Enabled as an error in the `recommended-js` preset (covered by `tsc --strict` in TypeScript). No options or automatic fixes.

The instance method checks its receiver. Passing an input to isValid() on today's date can accept invalid form data.

## Incorrect

```js
import dayjs from "dayjs";
const accepted = dayjs().isValid(input);
```

## Correct

```js
import dayjs from "dayjs";
const accepted = dayjs(input).isValid();
```

## Detection boundaries

Checks known Day.js instances with at least one explicit argument. A call containing only spreads may receive zero arguments and is skipped. For strict calendar validation, register customParseFormat and use `dayjs(input, "YYYY-MM-DD", true).isValid()`. Check missing input separately because undefined defaults to now.

[Day.js reference](https://day.js.org/docs/en/parse/is-valid) · [All rules](../../README.md#rules)
