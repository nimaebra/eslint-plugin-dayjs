import { test } from "node:test";
import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { Linter } from "eslint";
import type { Linter as LinterNS } from "eslint";
import plugin from "../lib";

const tsParser = require("@typescript-eslint/parser");
const fixturesDir = path.resolve(__dirname, "../tests/fixtures");
const fixtureFile = path.join(fixturesDir, "file.ts");

function lint(
  code: string,
  config: LinterNS.Config = plugin.configs.recommended,
  settings: Record<string, unknown> = {},
  filename?: string,
): string[] {
  const linter = new Linter({ configType: "flat" });
  const messages = linter.verify(
    code,
    {
      ...config,
      settings,
    },
    filename,
  );
  return messages.map((m) => m.ruleId ?? m.message);
}

test("v1.1 presets register exact rule sets and aliases", () => {
  const allRules = Object.keys(plugin.rules);
  assert.equal(allRules.length, 29);

  const recommended = Object.keys(plugin.configs.recommended.rules ?? {});
  assert.equal(recommended.length, 16);

  const typeChecked = Object.keys(
    plugin.configs["recommended-type-checked"].rules ?? {},
  );
  assert.equal(typeChecked.length, 19);
  assert.deepEqual(
    plugin.configs.recommendedTypeChecked,
    plugin.configs["recommended-type-checked"],
  );

  const jsRules = Object.keys(plugin.configs["recommended-js"].rules ?? {});
  assert.equal(jsRules.length, 24);
  assert.deepEqual(
    plugin.configs.recommendedJs,
    plugin.configs["recommended-js"],
  );

  // TS recommended must not duplicate tsc-caught rules.
  for (const redundant of [
    "dayjs/no-is-valid-arguments",
    "dayjs/no-reversed-arguments",
    "dayjs/no-misplaced-inclusivity",
    "dayjs/valid-is-between-inclusivity",
    "dayjs/no-method-as-condition",
    "dayjs/no-native-date-method",
    "dayjs/no-misplaced-strict-flag",
    "dayjs/no-string-strict-flag",
  ]) {
    assert.ok(
      !recommended.includes(redundant),
      `${redundant} must not be in recommended`,
    );
    assert.ok(
      jsRules.includes(redundant),
      `${redundant} must be in recommended-js`,
    );
  }
});

test("recommended-js handles aliases, wrappers and shadowed scopes", () => {
  const code =
    "import t from '@/dates'; const make=t; const a=make(); function f(a){a.isValid(x)} a.isValid(value);";
  assert.deepEqual(lint(code, plugin.configs["recommended-js"]), []);
  assert.deepEqual(
    lint(code, plugin.configs["recommended-js"], {
      dayjs: { importSources: ["@/dates"] },
    }),
    ["dayjs/no-is-valid-arguments"],
  );
});

test("local require and circular aliases are safe", () => {
  assert.deepEqual(
    lint(
      "function f(require){const d=require('dayjs');d().isValid(x)} const a=b,b=a;a.add(1,'D');",
      plugin.configs["recommended-js"],
    ),
    [],
  );
});

test("same-file mutable suppression is isolated", () => {
  const code = "import t from 'dayjs';t().add(1,'day');";
  assert.deepEqual(
    lint(code + " t.extend(require('dayjs/plugin/badMutable'));"),
    [],
  );
  assert.deepEqual(lint(code), ["dayjs/no-ignored-return-value"]);
});

test("parsing rules distinguish swapped positions and string flags in recommended-js", () => {
  assert.deepEqual(
    lint(
      "import t from 'dayjs'; t(x,'YYYY',true,'es'); t(x,'YYYY','es','false');",
      plugin.configs["recommended-js"],
    ),
    ["dayjs/no-misplaced-strict-flag", "dayjs/no-string-strict-flag"],
  );
});

test("range checks distinguish invalid units, invalid pairs and misplaced pairs in recommended-js", () => {
  assert.deepEqual(
    lint(
      "import t from 'dayjs'; const d=t(); d.isBetween(a,b,'day','xx'); d.isBetween(a,b,'[]'); d.isBetween(a,b,'typo','[]');",
      plugin.configs["recommended-js"],
    ),
    [
      "dayjs/valid-is-between-inclusivity",
      "dayjs/no-misplaced-inclusivity",
      "dayjs/valid-unit",
    ],
  );
});

test("wrapper aliases distinguish native calls from mutation of a copy in recommended-js", () => {
  const source =
    "import time from '@/time'; const x=time(); x.getTime(); x.toDate().setTime(0);";
  assert.deepEqual(lint(source, plugin.configs["recommended-js"]), []);
  assert.deepEqual(
    lint(source, plugin.configs["recommended-js"], {
      dayjs: { importSources: ["@/time"] },
    }),
    ["dayjs/no-native-date-method", "dayjs/no-detached-date-mutation"],
  );
});

test("recommended catches real v1 semantic bugs in TypeScript", () => {
  const code = `
    import type { Dayjs } from "dayjs";
    export function bad(d: Dayjs) {
      d.add(1, "D");
      return d.format("yyyy-MM-dd");
    }
  `;
  const config: LinterNS.Config = {
    files: ["**/*.ts"],
    ...plugin.configs.recommended,
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
        project: "./tsconfig.json",
        tsconfigRootDir: fixturesDir,
        disallowAutomaticSingleRunInference: true,
      },
    },
  };
  assert.deepEqual(lint(code, config, {}, fixtureFile), [
    "dayjs/no-ignored-return-value",
    "dayjs/valid-unit",
    "dayjs/valid-format-tokens",
    "dayjs/valid-format-tokens",
  ]);
});

test("analyzer handles dayjs/esm, let reassignment, satisfies/as wrappers, and spread args", () => {
  assert.deepEqual(
    lint(
      "import dayjs from 'dayjs/esm'; let d = dayjs('2025-01-01'); d = d.add(1, 'day'); d.add(1, 'D');",
      plugin.configs["recommended-js"],
    ),
    ["dayjs/no-ignored-return-value", "dayjs/valid-unit"],
  );
  assert.deepEqual(
    lint(
      "import dayjs from 'dayjs'; let d = dayjs('2025-01-01'); d = 'not-a-date'; d.add(1, 'D');",
      plugin.configs["recommended-js"],
    ),
    [],
  );
  assert.deepEqual(
    lint(
      "import dayjs from 'dayjs'; const d = dayjs('2025-01-01'); d.add(...args);",
      plugin.configs["recommended-js"],
    ),
    ["dayjs/no-ignored-return-value"],
  );
  assert.deepEqual(
    lint(
      "import dayjs from 'dayjs'; const d = dayjs('2025-01-01'); const next = d.add(...args); void next;",
      plugin.configs["recommended-js"],
    ),
    [],
  );
});

const typeCheckedDocRules = new Set([
  "no-nullable-input",
  "require-custom-parse-format",
  "require-locale-import",
]);

const optInDocRules = new Set([
  "no-global-state-mutation",
  "require-strict-parsing",
]);

for (const id of Object.keys(plugin.rules)) {
  test(`${id} documented examples`, () => {
    const text = fs.readFileSync(
      path.join(__dirname, "../docs/rules", `${id}.md`),
      "utf8",
    );
    const examples = Array.from(
      text.matchAll(/```(?:js|ts)\n([\s\S]*?)```/g),
      (m) => m[1],
    );
    assert.equal(examples.length, 2, `${id}.md should have 2 code examples`);

    if (typeCheckedDocRules.has(id)) {
      const config: LinterNS.Config = {
        files: ["**/*.ts"],
        ...plugin.configs["recommended-type-checked"],
        languageOptions: {
          parser: tsParser,
          parserOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            project: "./tsconfig.json",
            tsconfigRootDir: fixturesDir,
            disallowAutomaticSingleRunInference: true,
          },
        },
      };
      assert.deepEqual(lint(examples[0], config, {}, fixtureFile), [
        `dayjs/${id}`,
      ]);
      assert.deepEqual(lint(examples[1], config, {}, fixtureFile), []);
    } else if (optInDocRules.has(id)) {
      const config: LinterNS.Config = {
        plugins: { dayjs: plugin },
        rules: { [`dayjs/${id}`]: "error" },
      };
      assert.deepEqual(lint(examples[0], config), [`dayjs/${id}`]);
      assert.deepEqual(lint(examples[1], config), []);
    } else {
      assert.deepEqual(lint(examples[0], plugin.configs["recommended-js"]), [
        `dayjs/${id}`,
      ]);
      assert.deepEqual(lint(examples[1], plugin.configs["recommended-js"]), []);
    }
  });
}
