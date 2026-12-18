import type { Linter, Rule } from "eslint";
declare const plugin: {
  meta: { name: string; version: string };
  rules: Record<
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
