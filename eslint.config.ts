import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier";
import eslintPlugin from "eslint-plugin-eslint-plugin";
import nodePlugin from "eslint-plugin-n";
import tseslint from "typescript-eslint";
import dayjsPlugin from "./lib/index.js";

export default defineConfig(
  globalIgnores([
    "lib/**",
    ".test-dist/**",
    "tests/fixtures/**",
    "coverage/**",
    ".pnpm-store/**",
  ]),
  js.configs.recommended,
  {
    files: ["scripts/**/*.js"],
    extends: [nodePlugin.configs["flat/recommended-script"]],
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        __dirname: "readonly",
        require: "readonly",
        module: "readonly",
      },
    },
    rules: {
      "n/prefer-node-protocol": "error",
      "n/no-unsupported-features/node-builtins": "off",
    },
  },
  {
    files: [
      "src/**/*.ts",
      "tests/**/*.ts",
      "tests/config.mts",
      "eslint.config.ts",
    ],
    extends: [tseslint.configs.recommended],
    languageOptions: {
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
    },
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
      "no-redeclare": "off",
      eqeqeq: ["error", "always"],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["tests/**/*.ts"],
    plugins: { n: nodePlugin },
    rules: {
      "n/prefer-node-protocol": "error",
    },
  },
  {
    files: ["src/rules/**/*.ts", "tests/rules/**/*.test.ts"],
    extends: [eslintPlugin.configs.recommended],
    rules: {
      "eslint-plugin/prefer-object-rule": "off",
      "eslint-plugin/require-meta-type": "off",
      "eslint-plugin/require-meta-schema": "off",
      "eslint-plugin/require-meta-docs-description": "off",
      "eslint-plugin/require-meta-docs-recommended": "off",
      "eslint-plugin/meta-property-ordering": "off",
      "eslint-plugin/test-case-property-ordering": "off",
      "eslint-plugin/require-meta-default-options": "off",
    },
  },
  {
    files: ["src/**/*.ts"],
    ...dayjsPlugin.configs.recommended,
  },
  eslintConfigPrettier,
);
