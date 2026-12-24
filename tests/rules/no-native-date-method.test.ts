import { runRule } from "../helper";

runRule(
  "no-native-date-method",
  [
    "new Date().getTime(); d.toDate().getHours(); d.toDate().toDateString();",
    "d.toISOString(); d.valueOf(); d.toJSON(); d.toString(); d.toLocaleString();",
    "d.year(); d.date(); dayjs.getTime(); d.getTime?.();",
    "const native=d.toDate(); native.setFullYear(2027);",
    "unknown.getTime(); d.getCustomDate(); d.format().getTime();",
  ],
  [
    ["d.getTime();", "getter"],
    ["d['getDay']();", "getter"],
    ["dayjs.utc().getFullYear();", "getter"],
    ["d.startOf('day').getUTCHours();", "native"],
    ["d.setMonth(4);", "native"],
    ["d.setUTCSeconds(30);", "native"],
    ["d.getTimezoneOffset();", "native"],
    ["d.toLocaleDateString();", "native"],
    ["d.toUTCString();", "native"],
  ],
);
