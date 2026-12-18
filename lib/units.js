"use strict";
const aliases = new Map(
  Object.entries({
    y: "year",
    M: "month",
    w: "week",
    d: "day",
    D: "date",
    h: "hour",
    m: "minute",
    s: "second",
    ms: "millisecond",
    Q: "quarter",
  }),
);
const time = [
  "year",
  "month",
  "day",
  "hour",
  "minute",
  "second",
  "millisecond",
];
const components = new Set([...time, "date"]);
const arithmetic = new Set([...time, "week", "quarter"]);
const boundaries = new Set([...arithmetic, "date", "isoweek"]);
const units = new Map([
  // get() dispatches the normalized lowercase name. Camel-case plugin methods
  // such as isoWeek() work directly but cannot be reached through get().
  ["get", [0, new Set([...components, "quarter", "week", "weekday"])]],
  ["set", [0, components]],
  ...["add", "subtract", "diff"].map((m) => [m, [1, arithmetic]]),
  ...["startOf", "endOf"].map((m) => [m, [0, boundaries]]),
  ...["isSame", "isAfter", "isBefore", "isSameOrAfter", "isSameOrBefore"].map(
    (m) => [m, [1, boundaries]],
  ),
  ["isBetween", [2, boundaries]],
]);
const brackets = new Set(["()", "(]", "[)", "[]"]);
function normalize(unit) {
  return aliases.get(unit) ?? unit.toLowerCase().replace(/s$/, "");
}
module.exports = { units, brackets, normalize };
