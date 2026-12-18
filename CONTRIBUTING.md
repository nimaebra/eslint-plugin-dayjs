# Contributing

Use Node.js 24 and npm. Clone the repository, then run these commands from its root.

```sh
npm ci
npm run check
```

The check runs ESLint, compiles the TypeScript config fixture, runs the test suite and compares the npm package contents with an allowlist. For a single rule, run `node --test tests/valid-unit.test.js`.

## Changing a rule

1. Reproduce the behavior in Day.js and add a failing test. Include a nearby example that should pass, such as a shadowed name, getter overload or unrelated object.
2. Keep shared binding analysis in `lib/analyze.js` and method-specific unit handling in `lib/units.js`. Avoid running application code.
3. For a new rule, register it in `lib/index.js` and `lib/index.d.ts`. Adding a rule to the registry currently enables it in the recommended preset. Discuss that default before submitting.
4. Update the rule table and its guide in `docs/rules`. The integration tests run the two JavaScript blocks in each guide and expect one matching diagnostic in the first block and none in the second.
5. Run `npm run check`. Explain the bug, the detection boundary and any remaining false positives in the pull request.

## Trying the local package

Run `npm pack` here. In a separate fixture project, install the resulting tarball with `npm install --save-dev eslint /path/to/eslint-plugin-dayjs-0.1.0.tgz` and use the flat config from the README. Replace the filename for later versions.

Maintainers can follow the [release guide](RELEASING.md).
