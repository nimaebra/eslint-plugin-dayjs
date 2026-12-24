import { runRule } from "../helper";

runRule(
  "no-method-as-condition",
  [
    "if(d.isValid()) save(); if(!d.isBefore(end)) stop();",
    "const predicate=d.isSame.bind(d); const property=d.isValid;",
    "if(typeof d.isValid==='function') save(); if(d?.isValid) save();",
    "if (d.isBetween) enablePlugin(); if(d.isLeapYear) check();",
    "const fn=d.isAfter ?? fallback; if(other.isValid) ok();",
    "const key='isValid'; if(d[key]) test();",
  ],
  [
    ["if(d.isValid) save();", "reference"],
    ["!d.isAfter;", "reference"],
    ["d['isSame'] ? a : b;", "reference"],
    ["d.isBefore && submit();", "reference"],
    ["while(dayjs.utc().isValid) break;", "reference"],
    ["if(d.add(1,'day').isValid) save();", "reference"],
  ],
);
