Thank you for considering contributing to Vuemail.

We've created this guide to help you better understand how to contribute to the project, even if you've never contributed to an open source project before.

## How to report bugs

To report a bug, please first read our guide on [opening issues](https://vuemail.dev/docs/contributing/opening-issues).

## How to contribute code

To open a pull request, please first read our guide on [opening pull requests](https://vuemail.dev/docs/contributing/opening-pull-requests), which outlines our process for RFCs and pull requests.

### Codebase overview
If you need help getting familiar with our codebase, we recommend reading our [Codebase overview guide](https://vuemail.dev/docs/contributing/codebase-overview).

### Development workflow guide
We have also created a Development workflow guide to help you get familiar with the development workflow for Vuemail. It includes instructions for:
1. [Setting up your development environment](https://vuemail.dev/docs/contributing/development-workflow/1-setup)
2. [Running tests](https://vuemail.dev/docs/contributing/development-workflow/2-running-tests)
3. [Linting](https://vuemail.dev/docs/contributing/development-workflow/3-linting)
4. [Building](https://vuemail.dev/docs/contributing/development-workflow/4-building)
5. [Writing documentation](https://vuemail.dev/docs/contributing/development-workflow/5-writing-docs)

## Releasing

Releases are driven by [Changesets](https://github.com/changesets/changesets) and published from CI. Apart from the first publish of a new package, nobody publishes from a laptop.

1. Add a changeset to your pull request with `pnpm changeset`. Pick the packages and bump types, and commit the generated file. While the packages are 0.x, use `patch` for fixes and `minor` for new features and breaking changes.
2. When pull requests with changesets land on `main`, the Release workflow opens or updates a `chore: version packages` pull request. It bumps versions and writes each package's `CHANGELOG.md`. `@vuemaildev/vuemail` and `@vuemaildev/ui` always share a version.

   GitHub doesn't run CI on pull requests the workflow opens with its own token. To run the checks, close and reopen the version pull request, or push a commit to it. Add the release to `apps/docs/changelog.mdx` in the same pull request, as that page is written by hand.
3. Merging that pull request starts the release. CI builds and packs every public package whose version is not on npm yet, then publishes the tarballs in dependency order with [npm trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC, with provenance). There is no npm token.
4. For each published package, CI creates the git tag (`<name>@<version>`) and a GitHub Release whose notes are that version's `CHANGELOG.md` entry. `@vuemaildev/vuemail` is marked as the latest release.

If a job of the release fails for a passing reason, like an npm or GitHub outage, use "Re-run failed jobs" on the workflow run. Publishing skips versions that are already on npm and GitHub Releases that already exist. The publish results the GitHub Release job reads are kept for 7 days.

`@vuemaildev/ui` and `@vuemaildev/nuxt` accept any 0.x `@vuemaildev/vuemail` as a peer dependency, so a minor release of it doesn't bump them to 1.0.0. Update those ranges before releasing 1.0.0, as `pnpm install` fails until then.

`pnpm release:dry-run` prints what would be published, and `pnpm test:scripts` runs the specs of the release scripts in `scripts/`.

### One-time setup for maintainers

Do this once per package (`@vuemaildev/vuemail`, `@vuemaildev/ui`, `@vuemaildev/render`, `@vuemaildev/editor`, `@vuemaildev/nuxt` and `create-vuemail`), and again for any new package:

1. On npmjs.com, open the package, then Settings, then Trusted Publisher, and choose GitHub Actions.
2. Enter the repository owner `Psycarlo` (with this exact casing), the repository `vuemail` and the workflow filename `release.yml`. Leave the environment empty.
3. Optionally, on the same page, enable "Require two-factor authentication and disallow tokens".
4. Delete the `NPM_TOKEN` secret from the repository settings on GitHub.
5. In the repository settings under Actions, General, enable "Allow GitHub Actions to create and approve pull requests", so the workflow can open the version pull request.

A brand new package must be published once by hand before its Trusted Publisher can be configured.
