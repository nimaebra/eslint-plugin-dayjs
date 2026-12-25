# Changelog

All notable changes to `eslint-plugin-dayjs` are documented in this file.
This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-25

### Added

- **4 new core semantic rules (`recommended`):**
  - `valid-timezone` — catches invalid IANA timezone strings that throw `RangeError` at runtime (with optional `disallowLegacyAliases`).
  - `valid-utc-offset` — catches malformed offset strings silently ignored by Day.js and out-of-range numeric offsets.
  - `valid-duration-input` — catches non-ISO duration strings, invalid object keys, and passing a `Duration` directly to `dayjs()` / `dayjs.utc()` / `dayjs.tz()`.
  - `no-object-spread` — catches `{ ...d }` / `Object.assign()` on `Dayjs` and `Duration` instances that strip methods and expose internal `$` fields.
- **1 new type-checked rule (`recommended-type-checked`):**
  - `require-locale-import` — catches unloaded Day.js locales that silently fall back to English (supports TypeScript program discovery, same-file imports/custom definitions, and `settings.dayjs.locales`).
- **1 new opt-in rule:**
  - `require-strict-parsing` — enforces `strict = true` when parsing with format strings to prevent silent calendar rollover.
- Locale auto-detection and `settings.dayjs.locales` support in the 3-layer analyzer.
- Shared `isDiscarded()` and `isNaNNode()` analyzer helpers.
- npm version, npm downloads, Node.js version, and zero-dependencies badges in `README.md`.
- Developer experience tooling: migrated to `pnpm` (`pnpm-lock.yaml`), Prettier, `eslint-config-prettier`, Husky, `lint-staged`, Commitlint (Conventional Commits), `.editorconfig`, `.nvmrc`, and typed `eslint.config.ts` with `typescript-eslint`, `eslint-plugin-n`, and `eslint-plugin-eslint-plugin`.

### Changed

- Enhanced `require-plugin-dependencies` to enforce `weekYear` → `weekOfYear`, `isoWeeksInYear` → `isLeapYear`, and `duration.humanize()` → `relativeTime`.
- Enhanced `valid-component-range` to validate `date` (`1`–`31`), `hour` (`0`–`23`), `minute` (`0`–`59`), `second` (`0`–`59`), `millisecond` (`0`–`999`), `weekday` (`0`–`6`), `dayOfYear` (`1`–`366`), plural aliases, and `set()` equivalents.
- Enhanced `valid-format-tokens` to catch `HH:mm:SS`, `HH:mm:ss.sss`, standalone uppercase `Y`, and check `Duration.format()`.
- Enhanced `no-ambiguous-date-input` to catch `NaN` / `Number.NaN` and 3-argument `dayjs.tz()` calls.
- Enhanced `no-detached-date-mutation` to reuse `isDiscarded()` (`void`, `for` updates, and sequence expressions).
- Migrated CI (`node: [22, 24, 26]` × `eslint: [9, 10]`) and publish workflows to `pnpm`.
- Updated `CONTRIBUTING.md`, `RELEASING.md`, and PR template for `pnpm` and the TypeScript architecture.

### Removed

- Removed `package-lock.json` and `eslint.config.js` in favor of `pnpm-lock.yaml` and `eslint.config.ts`.

## [1.0.0] - 2026-12-24

### Added

- Migrated codebase to TypeScript with zero runtime dependencies and a 3-layer analyzer (`TypeChecker` → TS AST annotations → scope tracker).
- Split presets into `recommended` (12), `recommended-type-checked` (14), and `recommended-js` (20).
- Added 7 rules: `valid-format-tokens`, `no-ambiguous-date-input`, `valid-component-range`, `require-plugin-dependencies`, `no-nullable-input`, `require-custom-parse-format`, and `no-global-state-mutation`.

## [0.2.0] - 2026-12-18

### Added

- Added 8 additional Day.js rules for immutability, epoch mismatches, equality, timezone offsets, truthy checks, diff units, and detached `Date` mutation.

## [0.1.1] - 2026-12-18

### Fixed

- Packaging and release documentation refinements.

## [0.1.0] - 2026-12-18

### Added

- Initial release with 8 Day.js rules, MIT license, and automated release workflow.
