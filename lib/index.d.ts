import type { Linter, Rule } from "eslint";
declare const plugin: {
  meta: { name: string; version: string };
  rules: Record<
    | "no-detached-date-mutation"
    | "no-diff-unit-as-input"
    | "no-method-as-condition"
    | "no-misplaced-strict-flag"
    | "no-native-date-method"
    | "no-offset-in-tz-parser"
    | "no-string-strict-flag"
    | "valid-is-between-inclusivity"
    | "valid-unit"
    | "no-ignored-return-value"
    | "no-epoch-unit-mismatch"
    | "no-is-valid-arguments"
    | "no-reversed-arguments"
    | "no-fresh-instance-equality"
    | "no-misplaced-inclusivity"
    | "no-truthy-date-validation",
    Rule.RuleModule
  >;
  configs: { recommended: Linter.Config };
};
export = plugin;
