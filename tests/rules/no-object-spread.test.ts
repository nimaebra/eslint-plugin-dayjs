import { runRule, runTypedRule } from "../helper";

runRule(
  "no-object-spread",
  [
    "const copy = { ...plainObj };",
    "const copy = d.clone();",
    "const copy = dayjs.duration(1, 'day').clone();",
    "const copy = Object.assign({}, plainObj);",
    "function f(Object) { return Object.assign({}, d); }",
  ],
  [
    ["const copy = { ...d };", "objectSpread"],
    ["const copy = { a: 1, ...d };", "objectSpread"],
    ["const copy = { ...dayjs.duration(1, 'day') };", "objectSpread"],
    ["const copy = Object.assign({}, d);", "objectAssign"],
    ["const copy = Object.assign(d, { a: 1 });", "objectAssign"],
    [
      "const copy = Object.assign({}, dayjs.duration(1, 'day'));",
      "objectAssign",
    ],
  ],
);

runTypedRule(
  "no-object-spread",
  [
    "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return d.clone(); }",
  ],
  [
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return { ...d }; }",
      errors: [{ messageId: "objectSpread" }],
    },
    {
      code: "import type { Duration } from 'dayjs/plugin/duration'; export function f(dur: Duration) { return { ...dur }; }",
      errors: [{ messageId: "objectSpread" }],
    },
    {
      code: "import type { Dayjs } from 'dayjs'; export function f(d: Dayjs) { return Object.assign({}, d); }",
      errors: [{ messageId: "objectAssign" }],
    },
  ],
);
