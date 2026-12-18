"use strict";
require("./helper")(
  "no-misplaced-inclusivity",
  [
    "d.isBetween(a,b); d.isBetween(a,b,'day','[]');",
    "d.isBetween(a,b,undefined,'[)'); d.isBetween(...bounds,unit,'[]');",
    "d.isBetween(a,b,unknown); d.isBetween(a,b,'xx');",
  ],
  [
    ...["[]", "[)", "(]", "()"].map((pair) => [
      "d.isBetween(a,b,'" + pair + "');",
      "misplaced",
    ]),
    ["const pair='[]'; dayjs().isBetween(a,b,pair);", "misplaced"],
  ],
);
