"use strict";
const js = require("@eslint/js");
const plugin = require("./lib");
module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: "commonjs",
      globals: { __dirname: "readonly" },
    },
  },
  { files: ["lib/**/*.js"], ...plugin.configs.recommended },
];
