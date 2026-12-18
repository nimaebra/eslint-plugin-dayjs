"use strict";
require("./helper")(
  "no-fresh-instance-equality",
  [
    "const b=dayjs(); d===b; d===d; d.isSame(b);",
    "d===null; dayjs()!==undefined; d < dayjs(); dayjs() == 0;",
    "dayjs()===unknown; d.toDate()===dayjs(); d.unix()===dayjs().unix();",
  ],
  [
    ["d===dayjs();", "identity"],
    ["dayjs(a) != dayjs(b);", "identity"],
    ["d.clone() !== d;", "identity"],
    ["dayjs.utc() == d;", "identity"],
    ["d === dayjs.unix(0);", "identity"],
  ],
);
