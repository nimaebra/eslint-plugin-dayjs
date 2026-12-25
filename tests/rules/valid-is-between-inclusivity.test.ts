import { runRule } from "../helper";

runRule(
  "valid-is-between-inclusivity",
  [
    ...["()", "[]", "(]", "[)"].map(
      (pair) => `d.isBetween(a,b,'day','${pair}');`,
    ),
    "d.isBetween(a,b); d.isBetween(a,b,'day',undefined); d.isBetween(a,b,'[]');",
    "d.isBetween(a,b,'day',pair); d.isBetween(...bounds,unit,'xx');",
    "other.isBetween(a,b,'day','xx'); d.isBetween(a,b,...rest,'x');",
  ],
  [
    ["d.isBetween(a,b,'day','xx');", "invalid"],
    ["d.isBetween(a,b,undefined,'[');", "invalid"],
    ["d.isBetween(a,b,'ms','[ ]');", "invalid"],
    ["const pair=''; dayjs().isBetween(a,b,'hour',pair);", "invalid"],
    ["d.isBetween(a,b,'month',true);", "invalid"],
    ["d.isBetween(a,b,'month',1);", "invalid"],
    ["d.isBetween(a,b,'month',['[',']']);", "invalid"],
  ],
);
