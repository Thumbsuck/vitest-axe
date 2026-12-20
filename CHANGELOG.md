# Changelog

## v0.1.0

- Initial (pre)release

## v1.0.0 (WIP)

- Vitest peer dependency bumped to at least >=1
- Importing the `vitest-axe/extend-expect` module will now augment Vitest's `Assertion` and `AsymmetricMatchersContaining` types and extend `expect` as a side effect. Pre-release users who used it for extending types can remove `extend.expect(matchers)`.
- Fixed checks related to color contrast
- Removed the `lodash-es` dependency
- Array options passed to a configured `axe` (such as `runOnly`) now replace the configured defaults. Previously they were merged by index, so leftover default rules could still run.
- Renamed to `@thumbsuck/vitest-axe` and maintained independently of the original `vitest-axe`. Update the package name in your imports.
