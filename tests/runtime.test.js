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
