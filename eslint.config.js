"use strict";
const js = require("@eslint/js");
const tsParser = require("@typescript-eslint/parser");
const plugin = require("./lib");

module.exports = [
  { ignores: ["lib/**", ".test-dist/**", "tests/fixtures/**"] },
  js.configs.recommended,
  {
    files: ["scripts/**/*.js", "eslint.config.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { __dirname: "readonly", require: "readonly", module: "readonly" },
    },
  },
  {
    files: ["src/**/*.ts", "tests/**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
    },
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
      "no-redeclare": "off",
    },
  },
  {
    files: ["src/**/*.ts"],
    ...plugin.configs.recommended,
  },
];
