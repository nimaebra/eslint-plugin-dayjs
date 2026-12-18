"use strict";
require("./helper")(
  "no-epoch-unit-mismatch",
  [
    "dayjs(Date.now()); dayjs.unix(d.unix());",
    "dayjs(d.unix()*1000); dayjs.unix(Date.now()/1000);",
    "dayjs(1700000000); dayjs.unix(1700000000000);",
    "function f(Date){ dayjs.unix(Date.now()); }",
    "dayjs(other.unix()); dayjs.unix(value.valueOf());",
  ],
  [
    ["dayjs(d.unix());", "seconds"],
    ["dayjs.unix(Date.now());", "ms"],
    ["dayjs.unix(d.valueOf());", "ms"],
    ["const seconds=d.unix(); dayjs.utc(seconds);", "seconds"],
    ["dayjs.tz(d.unix(),'UTC');", "seconds"],
  ],
);
