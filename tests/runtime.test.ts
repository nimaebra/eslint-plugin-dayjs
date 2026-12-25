import { test } from "node:test";
import * as assert from "node:assert/strict";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import isBetween from "dayjs/plugin/isBetween";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import duration from "dayjs/plugin/duration";
import weekYear from "dayjs/plugin/weekYear";
import isoWeeksInYear from "dayjs/plugin/isoWeeksInYear";
import "dayjs/locale/es";

dayjs.extend(isoWeek);
dayjs.extend(isBetween);

const d = dayjs("2025-01-31T12:00");

test("Day.js dispatches D differently in get and add", () => {
  assert.equal(d.get("D"), 31);
  assert.equal(d.add(1, "D").diff(d), 1);
  assert.equal(d.add(1, "day").date(), 1);
  assert.equal(d.date(), 31);
});

test("Day.js lowercases get keys even with isoWeek enabled", () => {
  assert.equal(d.isoWeek(), 5);
  assert.throws(() => d.get("isoWeek" as never), TypeError);
});

test("isBetween interprets inclusivity only in position four", () => {
  const end = d.add(1, "day");
  assert.equal(d.isBetween(d, end, "[]" as never), false);
  assert.equal(d.isBetween(d, end, "millisecond", "[]"), true);
});

test("invalid instances remain truthy and isValid ignores input", () => {
  assert.equal(Boolean(dayjs(null)), true);
  assert.equal((d.isValid as unknown as (x: unknown) => boolean)(null), true);
  assert.equal(dayjs(null).isValid(), false);
});

dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);

test("a predicate reference stays truthy for invalid dates", () => {
  const invalid = dayjs(null);
  assert.equal(Boolean(invalid.isValid), true);
  assert.equal(invalid.isValid(), false);
});

test("native getTime belongs to the converted copy", () => {
  assert.throws(() => (d as unknown as Date).getTime(), TypeError);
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
  assert.equal(end.isBetween(d, end, "day", "xx" as never), true);
  assert.equal(end.isBetween(d, end, "day", "[)"), false);
});

test("format token mistakes produce wrong output", () => {
  const sample = dayjs("2025-03-15T14:45:00");
  assert.equal(sample.format("yyyy-MM-dd"), "yyyy-03-Sa");
  assert.equal(sample.format("YYYY-mm-DD"), "2025-45-15");
  assert.equal(sample.format("HH:MM"), "14:03");
  assert.equal(sample.format("YYYY-MM-DD at HH:mm"), "2025-03-15 pmt 14:45");
  assert.equal(sample.format("YYYY-MM-DD [at] HH:mm"), "2025-03-15 at 14:45");
});

test("ambiguous year number, numeric string, null, and undefined inputs", () => {
  assert.equal(dayjs(2025).toISOString(), "1970-01-01T00:00:02.025Z");
  assert.ok(dayjs("1700000000000").year() < 1900);
  assert.equal(dayjs("").isValid(), false);
  assert.equal(dayjs(null).isValid(), false);
  assert.equal(dayjs(undefined).isValid(), true);
});

test("out-of-range month and day setters silently roll over", () => {
  const jan15 = dayjs("2025-01-15");
  assert.equal(jan15.month(12).format("YYYY-MM-DD"), "2026-01-15");
  assert.equal(jan15.day(15).format("YYYY-MM-DD"), "2025-01-27");
});

test("duration rejects D, date, quarter, and isoWeek units", () => {
  assert.ok(Number.isNaN(dayjs.duration(1, "D").asMilliseconds()));
  assert.ok(Number.isNaN(dayjs.duration(1, "date" as never).asMilliseconds()));
  assert.ok(
    Number.isNaN(dayjs.duration(1, "quarter" as never).asMilliseconds()),
  );
  assert.equal(dayjs.duration(1, "day").asMilliseconds(), 86400000);
});

test("static tz parsing can shift an explicit instant", () => {
  const input = "2025-01-15T12:00:00Z";
  const zone = "America/New_York";
  assert.equal(dayjs.tz(input, zone).hour(), 12);
  assert.equal(dayjs(input).tz(zone).hour(), 7);
  assert.equal(dayjs(input).tz(zone).valueOf(), Date.parse(input));
});

test("customParseFormat changes parsing of dayjs.tz 3-arg and dayjs 2-arg", () => {
  const input = "01/02/2025";
  const fmt = "DD/MM/YYYY";
  const withoutPlugin = dayjs(input, fmt).format("YYYY-MM-DD");
  const tzWithoutPlugin = dayjs
    .tz(input, fmt, "America/New_York")
    .format("YYYY-MM-DD");
  dayjs.extend(customParseFormat);
  assert.equal(withoutPlugin, "2025-01-02");
  assert.notEqual(tzWithoutPlugin, "2025-02-01");
  assert.equal(dayjs(input, fmt).format("YYYY-MM-DD"), "2025-02-01");
  assert.equal(
    dayjs.tz(input, fmt, "America/New_York").format("YYYY-MM-DD"),
    "2025-02-01",
  );
});

test("strict parsing expects a locale before its boolean", () => {
  const input = "15 enero 2018";
  const fmt = "DD MMMM YYYY";
  assert.equal(
    (
      dayjs as unknown as (
        a: string,
        b: string,
        c: boolean,
        d: string,
      ) => dayjs.Dayjs
    )(input, fmt, true, "es").isValid(),
    false,
  );
  assert.equal(dayjs(input, fmt, "es", true).isValid(), true);
});

test("a string flag does not enforce strict calendar validation", () => {
  const input = "2025-02-29";
  const fmt = "YYYY-MM-DD";
  assert.equal(dayjs(input, fmt, "true").isValid(), true);
  assert.equal(dayjs(input, fmt, true).isValid(), false);
});

test("invalid timezone throws RangeError at runtime", () => {
  assert.throws(() => dayjs.tz("2025-01-15", "America/NewYork"), RangeError);
  assert.throws(() => dayjs.tz("2025-01-15", "UTC+2"), RangeError);
});

test("malformed utcOffset string is silently ignored and large numbers produce bogus offsets", () => {
  const base = dayjs("2025-01-15T12:00:00Z");
  assert.equal(base.utcOffset("UTC+5").format(), base.format());
  assert.match(base.utcOffset(3600).format(), /\+60:00$/);
});

test("invalid duration inputs evaluate to NaN and dayjs(duration) coerces to 1970", () => {
  assert.ok(Number.isNaN(dayjs.duration("1d").asMilliseconds()));
  assert.ok(
    Number.isNaN(
      dayjs
        .duration({ date: 1 } as unknown as Record<string, number>)
        .asMilliseconds(),
    ),
  );
  assert.equal(dayjs(dayjs.duration(1, "day") as never).year(), 1970);
});

test("object spread leaks internal Day.js fields and drops methods", () => {
  const copy = { ...(d as unknown as Record<string, unknown>) };
  assert.equal(typeof copy.format, "undefined");
  assert.ok("$d" in copy);
  assert.ok("$y" in copy);
});

test("missing plugin dependencies throw TypeError at runtime", () => {
  assert.throws(() => dayjs.duration(1, "day").humanize(), TypeError);
  dayjs.extend(weekYear);
  assert.throws(
    () => (d as unknown as { weekYear(): number }).weekYear(),
    TypeError,
  );
  dayjs.extend(isoWeeksInYear);
  assert.throws(
    () => (d as unknown as { isoWeeksInYear(): number }).isoWeeksInYear(),
    TypeError,
  );
});

test("date(0) rolls back into the previous month", () => {
  assert.equal(dayjs("2025-03-15").date(0).format("YYYY-MM-DD"), "2025-02-28");
});

test("HH:mm:SS and ss.sss format tokens corrupt output", () => {
  const sample = dayjs("2025-03-15T14:05:09.123");
  assert.equal(sample.format("HH:mm:SS"), "14:05:SS");
  assert.equal(sample.format("HH:mm:ss.sss"), "14:05:09.099");
  assert.equal(sample.format("HH:mm:ss.SSS"), "14:05:09.123");
});

test("unloaded locale silently falls back to English", () => {
  assert.equal(dayjs("2025-01-15").locale("fr").format("MMMM"), "January");
});
