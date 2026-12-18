# dayjs/valid-unit

Enabled as an error in the recommended preset. No options or automatic fixes.

A subscription can expire almost immediately when `add(1, "D")` falls back to one millisecond. Uppercase D represents the date of the month in getters. Lowercase d means a day in arithmetic.

## Incorrect

```js
import dayjs from "dayjs";
const expires = dayjs().add(1, "D");
```

## Correct

```js
import dayjs from "dayjs";
const expires = dayjs().add(1, "day");
const dayOfMonth = expires.get("D");
```

## Detection boundaries

Checks literal strings, constant strings and untagged static templates. Dynamic units and uncertain spread positions are skipped. Full names accept plural forms and mixed case. Short aliases are case-sensitive. Custom plugin units may require disabling this rule for a particular call.

| Methods                                                                             | Units                                                                                                                              |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| add, subtract, diff                                                                 | millisecond, second, minute, hour, day, week, month, quarter, year                                                                 |
| get, set                                                                            | millisecond, second, minute, hour, day, date, month, year. Get also allows week, quarter and weekday with the relevant extensions. |
| startOf, endOf, isBefore, isAfter, isSame, isSameOrBefore, isSameOrAfter, isBetween | Arithmetic units plus date and isoWeek                                                                                             |

The generic getter lowercases full units. With the isoWeek plugin, use `d.isoWeek()` directly. Calling `d.get("isoWeek")` can throw because the method name becomes `isoweek`.

Some units require extensions, including quarter for add and isoWeek for boundaries. The rule does not verify setup. Inclusivity pairs in the third isBetween position belong to [no-misplaced-inclusivity](no-misplaced-inclusivity.md).

[Day.js reference](https://day.js.org/docs/en/manipulate/add) · [All rules](../../README.md#rules)
