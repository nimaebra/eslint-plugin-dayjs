import { runRule } from "../helper";

runRule(
  "no-misplaced-strict-flag",
  [
    "dayjs(input,'YYYY',true); dayjs(input,'YYYY','de',true);",
    "dayjs.utc(input,'YYYY','en',false); dayjs(input,['YYYY'],false);",
    "dayjs.tz(input,'YYYY','UTC'); d.utc(true); d.tz(zone,true);",
    "dayjs(input,...args,true,'fr'); dayjs(input,format,strict,lang);",
    "parse(input,'YYYY',true,'es'); dayjs(input,'YYYY','es');",
  ],
  [
    ["dayjs(input,'DD MMMM YYYY',true,'es');", "order"],
    ["dayjs(input,true);", "format"],
    ["dayjs.utc(input,false);", "format"],
    ["dayjs.utc(input,['YYYY','YYYY-MM'],false,'de');", "order"],
    [
      "const strict=true, fmt='YYYY', locale='fr'; dayjs(input,fmt,strict,locale);",
      "order",
    ],
    ["dayjs(input,true,'YYYY');", "format"],
  ],
);
