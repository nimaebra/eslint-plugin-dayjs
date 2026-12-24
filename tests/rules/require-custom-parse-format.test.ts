import { runRule, runTypedRule } from "../helper";

runRule(
  "require-custom-parse-format",
  [
    // Without pluginInfo, must NOT false-positive.
    "dayjs(input, 'DD/MM/YYYY');",
    {
      code: "import dayjs from 'dayjs'; import cpf from 'dayjs/plugin/customParseFormat'; dayjs.extend(cpf); dayjs(input, 'DD/MM/YYYY');",
      settings: { dayjs: { plugins: [] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs(input, 'DD/MM/YYYY');",
      settings: { dayjs: { plugins: ["customParseFormat"] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs(input);",
      settings: { dayjs: { plugins: [] } },
    },
    {
      code: "import dayjs from 'dayjs'; dayjs(input, { format: 'YYYY-MM-DD' });",
      settings: { dayjs: { plugins: [] } },
    },
  ],
  [
    {
      code: "import dayjs from 'dayjs'; dayjs(input, 'DD/MM/YYYY');",
      settings: { dayjs: { plugins: [] } },
      errors: [{ messageId: "missingPlugin" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.utc(input, 'DD/MM/YYYY');",
      settings: { dayjs: { plugins: [] } },
      errors: [{ messageId: "missingPlugin" }],
    },
    {
      code: "import dayjs from 'dayjs'; dayjs.tz(input, 'DD/MM/YYYY', 'UTC');",
      settings: { dayjs: { plugins: [] } },
      errors: [{ messageId: "missingPlugin" }],
    },
  ],
);

runTypedRule(
  "require-custom-parse-format",
  [
    "import dayjs from 'dayjs'; import cpf from 'dayjs/plugin/customParseFormat'; dayjs.extend(cpf); export const d = dayjs('01/02/2025', 'DD/MM/YYYY');",
  ],
  [
    {
      code: "import dayjs from 'dayjs'; export const d = dayjs('01/02/2025', 'DD/MM/YYYY');",
      errors: [{ messageId: "missingPlugin" }],
    },
  ],
);
