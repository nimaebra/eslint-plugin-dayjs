import type { Linter, Rule } from "eslint";

import noAmbiguousDateInput from "./rules/no-ambiguous-date-input";
import noDetachedDateMutation from "./rules/no-detached-date-mutation";
import noDiffUnitAsInput from "./rules/no-diff-unit-as-input";
import noEpochUnitMismatch from "./rules/no-epoch-unit-mismatch";
import noFreshInstanceEquality from "./rules/no-fresh-instance-equality";
import noGlobalStateMutation from "./rules/no-global-state-mutation";
import noIgnoredReturnValue from "./rules/no-ignored-return-value";
import noIsValidArguments from "./rules/no-is-valid-arguments";
import noMethodAsCondition from "./rules/no-method-as-condition";
import noMisplacedInclusivity from "./rules/no-misplaced-inclusivity";
import noMisplacedStrictFlag from "./rules/no-misplaced-strict-flag";
import noNativeDateMethod from "./rules/no-native-date-method";
import noNullableInput from "./rules/no-nullable-input";
import noObjectSpread from "./rules/no-object-spread";
import noOffsetInTzParser from "./rules/no-offset-in-tz-parser";
import noReversedArguments from "./rules/no-reversed-arguments";
import noStringStrictFlag from "./rules/no-string-strict-flag";
import noTruthyDateValidation from "./rules/no-truthy-date-validation";
import requireCustomParseFormat from "./rules/require-custom-parse-format";
import requireLocaleImport from "./rules/require-locale-import";
import requirePluginDependencies from "./rules/require-plugin-dependencies";
import requireStrictParsing from "./rules/require-strict-parsing";
import validComponentRange from "./rules/valid-component-range";
import validDurationInput from "./rules/valid-duration-input";
import validFormatTokens from "./rules/valid-format-tokens";
import validIsBetweenInclusivity from "./rules/valid-is-between-inclusivity";
import validTimezone from "./rules/valid-timezone";
import validUnit from "./rules/valid-unit";
import validUtcOffset from "./rules/valid-utc-offset";

const pkg = require("../package.json") as { name: string; version: string };

const rules = {
  // Tier 1: Core semantic rules (recommended for TS and JS)
  "valid-format-tokens": validFormatTokens,
  "no-ambiguous-date-input": noAmbiguousDateInput,
  "valid-component-range": validComponentRange,
  "require-plugin-dependencies": requirePluginDependencies,
  "valid-unit": validUnit,
  "no-ignored-return-value": noIgnoredReturnValue,
  "no-epoch-unit-mismatch": noEpochUnitMismatch,
  "no-fresh-instance-equality": noFreshInstanceEquality,
  "no-offset-in-tz-parser": noOffsetInTzParser,
  "no-truthy-date-validation": noTruthyDateValidation,
  "no-diff-unit-as-input": noDiffUnitAsInput,
  "no-detached-date-mutation": noDetachedDateMutation,
  "valid-timezone": validTimezone,
  "valid-utc-offset": validUtcOffset,
  "valid-duration-input": validDurationInput,
  "no-object-spread": noObjectSpread,

  // Tier 2: TypeChecker-powered rules (recommended-type-checked)
  "no-nullable-input": noNullableInput,
  "require-custom-parse-format": requireCustomParseFormat,
  "require-locale-import": requireLocaleImport,

  // Tier 3: Plain-JS type-guard rules (recommended-js)
  "no-is-valid-arguments": noIsValidArguments,
  "no-reversed-arguments": noReversedArguments,
  "no-misplaced-inclusivity": noMisplacedInclusivity,
  "valid-is-between-inclusivity": validIsBetweenInclusivity,
  "no-method-as-condition": noMethodAsCondition,
  "no-native-date-method": noNativeDateMethod,
  "no-misplaced-strict-flag": noMisplacedStrictFlag,
  "no-string-strict-flag": noStringStrictFlag,

  // Opt-in rules
  "no-global-state-mutation": noGlobalStateMutation,
  "require-strict-parsing": requireStrictParsing,
} satisfies Record<string, Rule.RuleModule>;

const coreRuleIds = [
  "valid-format-tokens",
  "no-ambiguous-date-input",
  "valid-component-range",
  "require-plugin-dependencies",
  "valid-unit",
  "no-ignored-return-value",
  "no-epoch-unit-mismatch",
  "no-fresh-instance-equality",
  "no-offset-in-tz-parser",
  "no-truthy-date-validation",
  "no-diff-unit-as-input",
  "no-detached-date-mutation",
  "valid-timezone",
  "valid-utc-offset",
  "valid-duration-input",
  "no-object-spread",
] as const;

const typeCheckedRuleIds = [
  ...coreRuleIds,
  "no-nullable-input",
  "require-custom-parse-format",
  "require-locale-import",
] as const;

const jsRuleIds = [
  ...coreRuleIds,
  "no-is-valid-arguments",
  "no-reversed-arguments",
  "no-misplaced-inclusivity",
  "valid-is-between-inclusivity",
  "no-method-as-condition",
  "no-native-date-method",
  "no-misplaced-strict-flag",
  "no-string-strict-flag",
] as const;

function asErrors(ids: readonly string[]): Linter.RulesRecord {
  return Object.fromEntries(ids.map((id) => [`dayjs/${id}`, "error"]));
}

const plugin: {
  meta: { name: string; version: string };
  rules: typeof rules;
  configs: {
    recommended: Linter.Config;
    "recommended-type-checked": Linter.Config;
    recommendedTypeChecked: Linter.Config;
    "recommended-js": Linter.Config;
    recommendedJs: Linter.Config;
  };
} = {
  meta: { name: pkg.name, version: pkg.version },
  rules,
  configs: {} as never,
};

const recommended: Linter.Config = {
  name: "dayjs/recommended",
  plugins: { dayjs: plugin },
  rules: asErrors(coreRuleIds),
};

const recommendedTypeChecked: Linter.Config = {
  name: "dayjs/recommended-type-checked",
  plugins: { dayjs: plugin },
  rules: asErrors(typeCheckedRuleIds),
};

const recommendedJs: Linter.Config = {
  name: "dayjs/recommended-js",
  plugins: { dayjs: plugin },
  rules: asErrors(jsRuleIds),
};

plugin.configs = {
  recommended,
  "recommended-type-checked": recommendedTypeChecked,
  recommendedTypeChecked,
  "recommended-js": recommendedJs,
  recommendedJs,
};

export = plugin;
