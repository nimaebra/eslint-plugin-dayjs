import { runRule } from "../helper";

runRule(
  "no-string-strict-flag",
  [
    "dayjs(input,'YYYY',true); dayjs(input,'YYYY','es',false);",
    "dayjs(input,'YYYY','es'); dayjs(input,'YYYY','true',true);",
    "dayjs.tz(input,'YYYY','true'); dayjs(input,'true');",
    "dayjs(input,'YYYY',strict); dayjs(input,...formats,'true');",
    "other(input,'YYYY','true'); dayjs(input,{locale:'fr'},'false');",
  ],
  [
    ["dayjs(input,'YYYY-MM-DD','true');", "string"],
    ["dayjs(input,'YYYY','fr','false');", "string"],
    ["dayjs.utc(input,['YYYY','YYYY-MM'],'true');", "string"],
    [
      "const format='YYYY';const flag='false'; dayjs(input,format,flag);",
      "string",
    ],
    ["const formats=['YYYY'];dayjs(input,formats,'es',`true`);", "string"],
  ],
);
