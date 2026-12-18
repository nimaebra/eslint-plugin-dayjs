"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const dayjs = require("dayjs");
dayjs.extend(require("dayjs/plugin/isoWeek"));
dayjs.extend(require("dayjs/plugin/isBetween"));
const d = dayjs("2025-01-31T12:00");
test("Day.js dispatches D differently in get and add", () => {
  assert.equal(d.get("D"), 31);
  assert.equal(d.add(1, "D").diff(d), 1);
  assert.equal(d.add(1, "day").date(), 1);
  assert.equal(d.date(), 31);
});
test("Day.js lowercases get keys even with isoWeek enabled", () => {
  assert.equal(d.isoWeek(), 5);
  assert.throws(() => d.get("isoWeek"), TypeError);
});
test("isBetween interprets inclusivity only in position four", () => {
  const end = d.add(1, "day");
  assert.equal(d.isBetween(d, end, "[]"), false);
  assert.equal(d.isBetween(d, end, "millisecond", "[]"), true);
});
test("invalid instances remain truthy and isValid ignores input", () => {
  assert.equal(Boolean(dayjs(null)), true);
  assert.equal(d.isValid(null), true);
  assert.equal(dayjs(null).isValid(), false);
});

dayjs.extend(require("dayjs/plugin/customParseFormat"));
dayjs.extend(require("dayjs/plugin/utc"));
dayjs.extend(require("dayjs/plugin/timezone"));
require("dayjs/locale/es");

test("a predicate reference stays truthy for invalid dates", () => {
  const invalid = dayjs(null);
  assert.equal(Boolean(invalid.isValid), true);
  assert.equal(invalid.isValid(), false);
});
test("native getTime belongs to the converted copy", () => {
  assert.throws(() => d.getTime(), TypeError);
  assert.equal(d.valueOf(), d.toDate().getTime());
});
test("mutating a temporary Date leaves the Day.js instance unchanged", () => {
  const before = d.valueOf();
  d.toDate().setTime(0);
  assert.equal(d.valueOf(), before);
});
test("a unit alone is parsed as the date in diff", () => {
  assert.ok(Number.isNaN(d.diff("day")));
  assert.equal(d.diff(d.subtract(1, "day"), "day"), 1);
});
test("malformed brackets can include an unintended endpoint", () => {
  const end = d.add(1, "day");
  assert.equal(end.isBetween(d, end, "day", "xx"), true);
  assert.equal(end.isBetween(d, end, "day", "[)"), false);
});
test("strict parsing expects a locale before its boolean", () => {
  const input = "15 enero 2018",
    fmt = "DD MMMM YYYY";
  assert.equal(dayjs(input, fmt, true, "es").isValid(), false);
  assert.equal(dayjs(input, fmt, "es", true).isValid(), true);
});
test("a string flag does not enforce strict calendar validation", () => {
  const input = "2025-02-29",
    fmt = "YYYY-MM-DD";
  assert.equal(dayjs(input, fmt, "true").isValid(), true);
  assert.equal(dayjs(input, fmt, true).isValid(), false);
});
test("static tz parsing can shift an explicit instant", () => {
  const input = "2025-01-15T12:00:00Z",
    zone = "America/New_York";
  assert.equal(dayjs.tz(input, zone).hour(), 12);
  assert.equal(dayjs(input).tz(zone).hour(), 7);
  assert.equal(dayjs(input).tz(zone).valueOf(), Date.parse(input));
});
