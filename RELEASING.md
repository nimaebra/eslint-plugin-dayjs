# Publishing eslint-plugin-dayjs

The target is the public GitHub repository `nimaebra/eslint-plugin-dayjs` and the unscoped npm package `eslint-plugin-dayjs`. If the owner changes, update the README, package metadata and repository guard in the publish workflow together.

## First release

1. Create an empty public GitHub repository with the target name. From this local repository, check `git remote -v` and push the reviewed branch with `git push -u origin main`. Confirm that all CI jobs pass.
2. Create the GitHub Actions environment `npm`. Allow deployment only from release tags matching `v*`. Protect release tags and main, and enable environment reviewers when available. The workflow needs no stored npm token.
3. Check npm availability with `npm view eslint-plugin-dayjs`. A 404 does not reserve the name. If a package exists, verify ownership and version history before proceeding.
4. From a clean checkout of the reviewed commit, use the commands below. Confirm the npm account and review the dry run before the public publish. Use the account's required two-factor authentication.

```sh
npm login
npm whoami
pnpm install --frozen-lockfile
pnpm run check
npm publish --dry-run --access public
```

Run `npm publish --access public` once for the initial version. Verify `npm view eslint-plugin-dayjs@0.1.0 version license`. Tag that exact commit with `git tag -a v0.1.0 -m "Release v0.1.0"` and push the tag with `git push origin v0.1.0`. A tag alone does not trigger another publish. Skip creating a GitHub Release for this manually published version to avoid a duplicate npm upload.

## Automated releases

Before the first automated release, register a [GitHub Actions trusted publisher on npm](https://docs.npmjs.com/trusted-publishers/). Use the exact values below. npm currently requires the first successful upload within two days of adding the publisher, so configure it when the next version is ready.

| Field                | Value                 |
| -------------------- | --------------------- |
| Organization or user | `nimaebra`            |
| Repository           | `eslint-plugin-dayjs` |
| Workflow filename    | `publish.yml`         |
| Environment          | `npm`                 |
| Allowed operation    | Publish               |

1. On a release branch bump `version` in `package.json` (e.g. `pnpm version minor --no-git-tag-version`). Review `package.json` and `CHANGELOG.md`. Run `pnpm run check`, commit using Conventional Commits, and merge through a pull request.
2. After `main` passes CI, create a **stable** GitHub Release with a new tag exactly matching the version, such as `v1.1.0`, on that commit. Review the release notes. Publishing the release starts the npm workflow. Drafts, pre-releases and tag pushes alone do not publish.
3. The workflow repeats CI, checks the tag against the manifest and main history, installs dependencies with `pnpm install --frozen-lockfile --ignore-scripts`, runs `pnpm run build` to compile TypeScript into `lib/`, then publishes from a GitHub-hosted runner with OIDC and provenance (`npm publish --ignore-scripts --access public --provenance`). Approve the environment deployment if configured.
4. Verify the version, license and provenance on npm. For example, run `npm view eslint-plugin-dayjs@1.1.0 version license dist.attestations`.

If a run fails, check whether the version already exists before retrying. Re-run a failed job only for an unpublished version and an unchanged, reviewed tag. For a published defect, fix forward with a new version.
