import { describe, it } from "node:test";
import * as path from "node:path";
import { RuleTester } from "eslint";
import type { Rule } from "eslint";
import plugin from "../lib";

const tsParser = require("@typescript-eslint/parser") as Rule.RuleModule;

RuleTester.describe = describe;
RuleTester.it = it;

export const fixturesDir = path.resolve(__dirname, "../tests/fixtures");
export const fixtureFile = path.join(fixturesDir, "file.ts");

const tester = new RuleTester({
  languageOptions: { ecmaVersion: 2022, sourceType: "module" },
});

const typedTester = new RuleTester({
  languageOptions: {
    parser: tsParser as never,
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      project: "./tsconfig.json",
      tsconfigRootDir: fixturesDir,
      disallowAutomaticSingleRunInference: true,
    },
  },
});

const setup = "import dayjs from 'dayjs'; const d=dayjs(input); ";

export type ValidCase =
  | string
  | {
      code: string;
      settings?: Record<string, unknown>;
      options?: unknown[];
      languageOptions?: Record<string, unknown>;
    };

export type InvalidCase =
  | [string, string]
  | {
      code: string;
      errors: Array<{ messageId: string }>;
      settings?: Record<string, unknown>;
      options?: unknown[];
      languageOptions?: Record<string, unknown>;
    };

export function runRule(
  id: keyof typeof plugin.rules,
  valid: ValidCase[],
  invalid: InvalidCase[],
  extraSettings?: Record<string, unknown>,
): void {
  const settingsOpt = extraSettings ? { settings: extraSettings } : {};
  const invalidCases = invalid.map((entry) => {
    if (Array.isArray(entry)) {
      return {
        code: setup + entry[0],
        errors: [{ messageId: entry[1] }],
        output: null,
        ...settingsOpt,
      };
    }
    return {
      code: entry.code,
      errors: entry.errors,
      output: null,
      ...(entry.options ? { options: entry.options } : {}),
      ...(entry.settings || extraSettings
        ? { settings: { ...extraSettings, ...entry.settings } }
        : {}),
      ...(entry.languageOptions
        ? { languageOptions: entry.languageOptions }
        : {}),
    };
  });

  const firstInvalid = invalid.find((e): e is [string, string] =>
    Array.isArray(e),
  );

  const extraValid: ValidCase[] = firstInvalid
    ? [
        {
          code:
            "import dayjs from 'dayjs'; function f(dayjs) { const d=dayjs(); " +
            firstInvalid[0] +
            " }",
          ...settingsOpt,
        },
        {
          code: "const dayjs=()=>custom; const d=dayjs(); " + firstInvalid[0],
          ...settingsOpt,
        },
        {
          code:
            "import type dayjs from 'dayjs'; const d=dayjs(); " +
            firstInvalid[0],
          languageOptions: { parser: tsParser },
          ...settingsOpt,
        },
      ]
    : [];

  const extraInvalid = firstInvalid
    ? [
        {
          code:
            "import { default as dayjs } from 'dayjs'; const d = dayjs(input) as Dayjs; " +
            firstInvalid[0],
          errors: [{ messageId: firstInvalid[1] }],
          output: null,
          languageOptions: { parser: tsParser },
          ...settingsOpt,
        },
        {
          code:
            "const dayjs=require('dayjs'); const d=dayjs(); " + firstInvalid[0],
          errors: [{ messageId: firstInvalid[1] }],
          output: null,
          ...settingsOpt,
        },
      ]
    : [];

  tester.run(id, plugin.rules[id], {
    valid: [
      ...valid.map((c) =>
        typeof c === "string" ? { code: setup + c, ...settingsOpt } : c,
      ),
      ...extraValid,
    ],
    invalid: [...invalidCases, ...extraInvalid],
  });
}

export function runTypedRule(
  id: keyof typeof plugin.rules,
  valid: Array<
    | string
    | { code: string; settings?: Record<string, unknown>; options?: unknown[] }
  >,
  invalid: Array<{
    code: string;
    errors: Array<{ messageId: string }>;
    settings?: Record<string, unknown>;
    options?: unknown[];
  }>,
  extraSettings?: Record<string, unknown>,
): void {
  const settingsOpt = extraSettings ? { settings: extraSettings } : {};
  typedTester.run(`${id} (type-checked)`, plugin.rules[id], {
    valid: valid.map((c) =>
      typeof c === "string"
        ? { code: c, filename: fixtureFile, ...settingsOpt }
        : {
            code: c.code,
            filename: fixtureFile,
            ...(c.options ? { options: c.options } : {}),
            ...(c.settings || extraSettings
              ? { settings: { ...extraSettings, ...c.settings } }
              : {}),
          },
    ),
    invalid: invalid.map((entry) => ({
      code: entry.code,
      filename: fixtureFile,
      errors: entry.errors,
      output: null,
      ...(entry.options ? { options: entry.options } : {}),
      ...(entry.settings || extraSettings
        ? { settings: { ...extraSettings, ...entry.settings } }
        : {}),
    })),
  });
}
