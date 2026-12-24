export const aliases = new Map<string, string>(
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

const components = new Set<string>([...time, "date"]);
const arithmetic = new Set<string>([...time, "week", "quarter"]);
const diffAllowed = new Set<string>([...time, "week", "quarter"]);
const boundaries = new Set<string>([...arithmetic, "date", "isoweek"]);

export const units = new Map<string, [number, Set<string>]>([
  // get() dispatches the normalized lowercase name. Camel-case plugin methods
  // such as isoWeek() work directly but cannot be reached through get().
  ["get", [0, new Set([...components, "quarter", "week", "weekday"])]],
  ["set", [0, components]],
  ["add", [1, arithmetic]],
  ["subtract", [1, arithmetic]],
  ["diff", [1, diffAllowed]],
  ["startOf", [0, boundaries]],
  ["endOf", [0, boundaries]],
  ["isSame", [1, boundaries]],
  ["isAfter", [1, boundaries]],
  ["isBefore", [1, boundaries]],
  ["isSameOrAfter", [1, boundaries]],
  ["isSameOrBefore", [1, boundaries]],
  ["isBetween", [2, boundaries]],
]);

export const durationUnitSet = new Set<string>([
  "millisecond",
  "second",
  "minute",
  "hour",
  "day",
  "week",
  "month",
  "year",
]);

export const durationMethods = new Map<string, number>([
  ["as", 0],
  ["get", 0],
  ["add", 1],
  ["subtract", 1],
]);

export const brackets = new Set<string>(["()", "(]", "[)", "[]"]);

export function normalize(unit: string): string {
  return aliases.get(unit) ?? unit.toLowerCase().replace(/s$/, "");
}

export function pluginRequiredForUnit(
  method: string,
  normalizedUnit: string,
): string | undefined {
  if (normalizedUnit === "quarter") {
    // diff() supports quarter in core dayjs without quarterOfYear plugin.
    if (method === "diff") return undefined;
    return "quarterOfYear";
  }
  if (normalizedUnit === "isoweek") return "isoWeek";
  if (method === "get" && normalizedUnit === "week") return "weekOfYear";
  if (method === "get" && normalizedUnit === "weekday") return "weekday";
  return undefined;
}
