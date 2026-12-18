"use strict";
const assert = require("node:assert/strict");
const { argv } = require("node:process");
const pkg = require("../package.json");
assert.equal(pkg.name, "eslint-plugin-dayjs");
assert.match(
  pkg.version,
  /^\d+\.\d+\.\d+$/,
  "Only stable versions can use the latest tag.",
);
assert.equal(
  argv[2],
  "v" + pkg.version,
  "Release tag must match package.json.",
);
