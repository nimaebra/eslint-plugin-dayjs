import type { Linter } from "eslint";
import dayjs from "../lib/index.js";

export default [
  dayjs.configs.recommended,
  { plugins: { dayjs }, rules: { "dayjs/valid-unit": "warn" } },
] satisfies Linter.Config[];
