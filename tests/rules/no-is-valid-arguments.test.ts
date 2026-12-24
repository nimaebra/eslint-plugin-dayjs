import { runRule } from "../helper";

runRule(
  "no-is-valid-arguments",
  [
    "d.isValid(); dayjs(value,'YYYY-MM-DD',true).isValid();",
    "d.isValid(...maybeEmpty); validator.isValid(value);",
    "dayjs.isValid(value); d.toDate().isValid(value);",
  ],
  [
    ["d.isValid(input);", "arguments"],
    ["dayjs().isValid(null, true);", "arguments"],
    ["d.add(1,'day')['isValid'](value);", "arguments"],
    ["d?.isValid(value);", "arguments"],
  ],
);
