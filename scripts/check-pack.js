"use strict";
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { env, execPath } = require("node:process");
const plugin = require("../lib");
const pkg = require("../package.json");

const [pack] = JSON.parse(
  execFileSync(
    execPath,
    [env.npm_execpath, "pack", "--dry-run", "--ignore-scripts", "--json"],
    { encoding: "utf8" },
  ),
);
assert.equal(pack.name, pkg.name);
assert.equal(pack.version, pkg.version);
assert.equal(pkg.license, "MIT");
const files = pack.files.map((f) => f.path);
const coreModules = ["index", "types", "analyze", "units", "format"];
const expected = [
  "LICENSE",
  "README.md",
  "package.json",
  ...coreModules.flatMap((m) => [`lib/${m}.js`, `lib/${m}.d.ts`]),
  ...Object.keys(plugin.rules).flatMap((id) => [
    `lib/rules/${id}.js`,
    `lib/rules/${id}.d.ts`,
    `docs/rules/${id}.md`,
  ]),
];
assert.deepEqual(
  files.sort(),
  expected.sort(),
  "Check the package contents and update scripts/check-pack.js for intentional changes.",
);
require("node:console").log(
  pack.filename,
  files.length,
  "files,",
  pack.size,
  "bytes",
);
