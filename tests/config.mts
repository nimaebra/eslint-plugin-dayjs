import type { Linter } from "eslint";
import dayjs from "../lib/index.js";

export default [
  dayjs.configs.recommended,
  dayjs.configs.recommendedTypeChecked,
  dayjs.configs["recommended-type-checked"],
  dayjs.configs.recommendedJs,
  dayjs.configs["recommended-js"],
  { plugins: { dayjs }, rules: { "dayjs/valid-unit": "warn" } },
] satisfies Linter.Config[];
