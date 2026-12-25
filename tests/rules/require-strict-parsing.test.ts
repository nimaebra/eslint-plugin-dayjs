import { runRule } from "../helper";

runRule(
  "require-strict-parsing",
  [
    "dayjs(input);",
    "dayjs('2025-02-28');",
    "dayjs(input, 'YYYY-MM-DD', true);",
    "dayjs(input, 'YYYY-MM-DD', 'es', true);",
    "dayjs.utc(input, 'YYYY-MM-DD', true);",
    "dayjs.utc(input, 'YYYY-MM-DD', 'es', true);",
    "dayjs(input, 'YYYY-MM-DD', isStrict);",
    "dayjs(input, 'YYYY-MM-DD', 'es', isStrict);",
  ],
  [
    ["dayjs(input, 'YYYY-MM-DD');", "missingStrict"],
    ["dayjs(input, ['YYYY-MM-DD', 'DD/MM/YYYY']);", "missingStrict"],
    ["dayjs(input, 'YYYY-MM-DD', 'es');", "missingStrict"],
    ["dayjs(input, 'YYYY-MM-DD', false);", "strictFalse"],
    ["dayjs(input, 'YYYY-MM-DD', 'es', false);", "strictFalse"],
    ["dayjs.utc(input, 'YYYY-MM-DD');", "missingStrict"],
    ["dayjs.utc(input, 'YYYY-MM-DD', false);", "strictFalse"],
  ],
);
