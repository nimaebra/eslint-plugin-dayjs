"use strict";
require("./helper")(
  "no-truthy-date-validation",
  [
    "if(d.isValid()) save(); if(!dayjs(raw).isValid()) fail();",
    "const x=raw && dayjs(raw); const y=dayjs(raw) ?? fallback;",
    "if (dayjs(raw).year()) submit(); if(d) save();",
    "if (dayjs(raw).isBefore(d)) submit();",
  ],
  [
    ["if(dayjs(raw)) save();", "truthy"],
    ["!dayjs(raw);", "truthy"],
    ["while(dayjs.utc(raw)) break;", "truthy"],
    ["dayjs(raw) ? a : b;", "truthy"],
    ["dayjs(raw) && submit();", "truthy"],
    ["if(d.add(1,'day')) save();", "truthy"],
  ],
);
