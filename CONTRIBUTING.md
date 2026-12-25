# Contributing

Use Node.js 22+ (Node 24 is pinned in `.nvmrc`) and `pnpm`. Clone the repository, then run these commands from its root.

```sh
pnpm install
pnpm run check
```

`pnpm run check` compiles TypeScript (`lib/`), verifies Prettier formatting, runs ESLint (`eslint.config.ts` with `typescript-eslint`, `eslint-plugin-n`, `eslint-plugin-eslint-plugin`, and self-dogfooding `eslint-plugin-dayjs`), type-checks `tests/config.mts`, runs the full test suite, and compares the packed tarball contents against the allowlist in `scripts/check-pack.js`.

## Developer workflow

- `pnpm run format` — format files with Prettier.
- `pnpm run lint` / `pnpm run lint:fix` — lint with ESLint 10 flat config (`eslint.config.ts`).
- `pnpm test` — build sources/tests and run unit, type-checked, runtime, and doc-example integration tests.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) enforced by Husky + Commitlint (`feat:`, `fix:`, `docs:`, `chore:`, etc.).
- Staged files are automatically linted and formatted on commit via `lint-staged`.

## Changing a rule

1. Reproduce the behavior in Day.js and add a failing test in `tests/rules/<rule>.test.ts` (and a runtime proof in `tests/runtime.test.ts` when introducing a new bug pattern). Include a nearby valid case such as a shadowed name, getter overload, or unrelated object.
2. Keep shared binding, plugin, and locale analysis in `src/analyze.ts`, unit handling in `src/units.ts`, and format token analysis in `src/format.ts`. Avoid running application code.
3. For a new rule, add `src/rules/<id>.ts` and register it in `src/index.ts` under the right preset tier:
   - `recommended` (core semantic bugs `tsc --strict` cannot catch),
   - `recommended-type-checked` (requires `TypeChecker` or explicit config),
   - `recommended-js` (plain-JS type-guard rules), or
   - opt-in only.
4. Update `README.md`, `tests/integration.test.ts` (preset counts), and `docs/rules/<id>.md`. The integration tests execute **both** `js`/`ts` code blocks in every guide and expect one matching diagnostic in the first block and none in the second.
5. Run `pnpm run check` (and `CI=true TZ=UTC pnpm test`). Explain the bug, detection boundaries, and any remaining false positives in the pull request.

## Trying the local package

Run `pnpm pack` here. In a separate fixture project, install the resulting tarball with `pnpm add -D eslint /path/to/eslint-plugin-dayjs-1.1.0.tgz` and use the flat config from the README.

Maintainers can follow the [release guide](RELEASING.md).
