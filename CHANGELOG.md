# Changelog

## v0.1.0

- Initial (pre)release

## v1.0.0 (WIP)

- Vitest peer dependency bumped to at least >=1
- Importing the `vitest-axe/extend-expect` module will now augment Vitest's `Assertion` and `AsymmetricMatchersContaining` types and extend `expect` as a side effect. Pre-release users who used it for extending types can remove `extend.expect(matchers)`.
- Fixed checks related to color contrast
- Removed the `lodash-es` dependency
- Array options passed to a configured `axe` (such as `runOnly`) now replace the configured defaults. Previously they were merged by index, so leftover default rules could still run.
- The package can now be imported in Vitest browser mode. It no longer uses Node's `createRequire`.
- Simultaneous `axe` calls are now queued. Previously the first could scan the second's markup and miss violations, while the second rejected with "Axe is already running".
- `axe` now rejects when a custom reporter throws. Previously the promise never settled.
- **Breaking:** `globalOptions` passed to `configureAxe` now apply only to the instance it returns. Previously they changed every instance, including the default `axe`. Import your configured instance wherever you need those options. Invalid `globalOptions` now reject when `axe` runs instead of throwing from `configureAxe`.
- Renamed to `@thumbsuck/vitest-axe` and maintained independently of the original `vitest-axe`. Update the package name in your imports.
