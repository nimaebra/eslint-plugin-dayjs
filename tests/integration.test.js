"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Linter } = require("eslint");
const plugin = require("..");
function lint(code, settings = {}) {
  const linter = new Linter({ configType: "flat" });
  const messages = linter.verify(code, {
    ...plugin.configs.recommended,
    settings,
  });
  return messages.map((m) => m.ruleId ?? m.message);
}
test("recommended preset handles aliases, wrappers and shadowed scopes", () => {
  const code =
    "import t from '@/dates'; const make=t; const a=make(); function f(a){a.isValid(x)} a.isValid(value);";
  assert.deepEqual(lint(code), []);
  assert.deepEqual(lint(code, { dayjs: { importSources: ["@/dates"] } }), [
    "dayjs/no-is-valid-arguments",
  ]);
});
test("one diagnostic for third-slot brackets and none for correct usage", () => {
  assert.deepEqual(
    lint(
      "import t from 'dayjs';const d=t(); d.isBetween(a,b,'[]'); d.isBetween(a,b,'day','[]');",
    ),
    ["dayjs/no-misplaced-inclusivity"],
  );
});
test("local require and circular aliases are safe", () => {
  assert.deepEqual(
    lint(
      "function f(require){const d=require('dayjs');d().isValid(x)} const a=b,b=a;a.add(1,'D');",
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
for (const id of Object.keys(plugin.rules)) {
  test(id + " documented examples", () => {
    const text = fs.readFileSync(
      path.join(__dirname, "../docs/rules", id + ".md"),
      "utf8",
    );
    const examples = Array.from(
      text.matchAll(/```js\n([\s\S]*?)```/g),
      (m) => m[1],
    );
    assert.equal(examples.length, 2);
    assert.deepEqual(lint(examples[0]), ["dayjs/" + id]);
    assert.deepEqual(lint(examples[1]), []);
  });
}

test("the 0.2 preset registers all 16 rules exactly once", () => {
  const rules = Object.keys(plugin.rules);
  assert.equal(rules.length, 16);
  assert.deepEqual(
    plugin.configs.recommended.rules,
    Object.fromEntries(rules.map((id) => ["dayjs/" + id, "error"])),
  );
});
test("parsing rules distinguish swapped positions and string flags", () => {
  assert.deepEqual(
    lint(
      "import t from 'dayjs'; t(x,'YYYY',true,'es'); t(x,'YYYY','es','false');",
    ),
    ["dayjs/no-misplaced-strict-flag", "dayjs/no-string-strict-flag"],
  );
});
test("the range checks distinguish invalid units, invalid pairs and misplaced pairs", () => {
  assert.deepEqual(
    lint(
      "import t from 'dayjs'; const d=t(); d.isBetween(a,b,'day','xx'); d.isBetween(a,b,'[]'); d.isBetween(a,b,'typo','[]');",
    ),
    [
      "dayjs/valid-is-between-inclusivity",
      "dayjs/no-misplaced-inclusivity",
      "dayjs/valid-unit",
    ],
  );
});
test("wrapper aliases distinguish native calls from mutation of a copy", () => {
  const source =
    "import time from '@/time'; const x=time(); x.getTime(); x.toDate().setTime(0);";
  assert.deepEqual(lint(source), []);
  assert.deepEqual(lint(source, { dayjs: { importSources: ["@/time"] } }), [
    "dayjs/no-native-date-method",
    "dayjs/no-detached-date-mutation",
  ]);
});
