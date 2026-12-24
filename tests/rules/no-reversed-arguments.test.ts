import { runRule } from "../helper";

runRule(
  "no-reversed-arguments",
  [
    "d.add(1,'day'); d.set('day',1); d.subtract(2,'month');",
    "d.add(duration); d.set({day:1}); d.add(input,other); d.add('5','days');",
  ],
  [
    ["d.add('day',2);", "reversed"],
    ["d.subtract('months',-3);", "reversed"],
    ["d.set(1,'date');", "reversed"],
    ["const value=0; d.set(value,'year');", "reversed"],
  ],
);
