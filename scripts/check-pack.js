"use strict";
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { env, execPath } = require("node:process");
const plugin = require("../lib");
const pkg = require("../package.json");

const npmExecPath = env.npm_execpath;
const raw = npmExecPath
  ? execFileSync(
      execPath,
      [npmExecPath, "pack", "--dry-run", "--ignore-scripts", "--json"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    )
  : execFileSync("pnpm", ["pack", "--dry-run", "--ignore-scripts", "--json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });

const objStart = raw.indexOf("{");
const arrStart = raw.indexOf("[");
const jsonStart =
  objStart === -1
    ? arrStart
    : arrStart === -1
      ? objStart
      : Math.min(objStart, arrStart);
assert.notEqual(jsonStart, -1, "Pack command did not return JSON output.");

const parsed = JSON.parse(raw.slice(jsonStart));
const pack = Array.isArray(parsed) ? parsed[0] : parsed;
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
const sizeSummary = typeof pack.size === "number" ? `, ${pack.size} bytes` : "";
require("node:console").log(
  `${pack.filename} ${files.length} files${sizeSummary}`,
);
