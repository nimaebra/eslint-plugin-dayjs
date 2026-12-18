"use strict";
const { it, describe } = require("node:test");
const { RuleTester } = require("eslint");
const plugin = require("..");
RuleTester.describe = describe;
RuleTester.it = it;
const tester = new RuleTester({
  languageOptions: { ecmaVersion: 2022, sourceType: "module" },
});
const setup = "import dayjs from 'dayjs'; const d=dayjs(input); ";
module.exports = (id, valid, invalid) => {
  const ts = require("@typescript-eslint/parser");
  const jsCases = invalid.map(([code, messageId]) => ({
    code: setup + code,
    errors: [{ messageId }],
    output: null,
  }));
  tester.run(id, plugin.rules[id], {
    valid: [
      ...valid.map((c) => (typeof c === "string" ? setup + c : c)),
      {
        code:
          "import dayjs from 'dayjs'; function f(dayjs) { const d=dayjs(); " +
          invalid[0][0] +
          " }",
      },
      { code: "const dayjs=()=>custom; const d=dayjs(); " + invalid[0][0] },
      {
        code:
          "import type dayjs from 'dayjs'; const d=dayjs(); " + invalid[0][0],
        languageOptions: { parser: ts },
      },
    ],
    invalid: [
      ...jsCases,
      {
        ...jsCases[0],
        code:
          "import { default as dayjs } from 'dayjs'; const d = dayjs(input) as Dayjs; " +
          invalid[0][0],
        languageOptions: { parser: ts },
      },
      {
        ...jsCases[0],
        code: "const dayjs=require('dayjs'); const d=dayjs(); " + invalid[0][0],
      },
    ],
  });
};
