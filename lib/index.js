"use strict";
const { name, version } = require("../package.json");
const rules = {
  "valid-unit": require("./rules/valid-unit"),
  "no-ignored-return-value": require("./rules/no-ignored-return-value"),
  "no-epoch-unit-mismatch": require("./rules/no-epoch-unit-mismatch"),
  "no-is-valid-arguments": require("./rules/no-is-valid-arguments"),
  "no-reversed-arguments": require("./rules/no-reversed-arguments"),
  "no-fresh-instance-equality": require("./rules/no-fresh-instance-equality"),
  "no-misplaced-inclusivity": require("./rules/no-misplaced-inclusivity"),
  "no-truthy-date-validation": require("./rules/no-truthy-date-validation"),
  "no-detached-date-mutation": require("./rules/no-detached-date-mutation"),
  "no-diff-unit-as-input": require("./rules/no-diff-unit-as-input"),
  "no-method-as-condition": require("./rules/no-method-as-condition"),
  "no-misplaced-strict-flag": require("./rules/no-misplaced-strict-flag"),
  "no-native-date-method": require("./rules/no-native-date-method"),
  "no-offset-in-tz-parser": require("./rules/no-offset-in-tz-parser"),
  "no-string-strict-flag": require("./rules/no-string-strict-flag"),
  "valid-is-between-inclusivity": require("./rules/valid-is-between-inclusivity"),
};
const plugin = { meta: { name, version }, rules, configs: {} };
plugin.configs.recommended = {
  name: "dayjs/recommended",
  plugins: { dayjs: plugin },
  rules: Object.fromEntries(
    Object.keys(rules).map((id) => ["dayjs/" + id, "error"]),
  ),
};
module.exports = plugin;
