<div align="center">
<h1>@thumbsuck/vitest-axe</h1>

<p>Custom Vitest matcher for testing accessibility with aXe</p>

</div>

---

<!-- prettier-ignore-start -->
[![version][version-badge]][package]
[![MIT License][license-badge]][license]

[![Watch on GitHub][github-watch-badge]][github-watch]
<!-- prettier-ignore-end -->

This is an independently maintained fork of
[`vitest-axe`](https://github.com/chaance/vitest-axe) by Chance Strickland.

The original library is a fork of [`jest-axe`](https://github.com/nickcolley/jest-axe).
It shares that library's implementation and API. It is intended to make it
easier to include its matchers without clashes between [Vitest][vitest] and
Jest's environment or types.

See the [`README` for the original package](https://github.com/nickcolley/jest-axe/blob/main/README.md) for usage details.

> [!IMPORTANT]
> There is currently a [bug in Happy DOM](https://github.com/capricorn86/happy-dom/issues/978) related to its implementation of `Node.prototype.isConnected`. [This causes compatibility issues with axe,](https://github.com/dequelabs/axe-core/issues/4087) which means that this library will not work if your [Vitest environment](https://vitest.dev/guide/environment.html#test-environment) is set to `happy-dom`.

## Installation

This module should be installed as one of your project's `devDependencies`:

```shell
# with npm
npm install --save-dev @thumbsuck/vitest-axe
# yarn
yarn add --dev @thumbsuck/vitest-axe
# pnpm
pnpm add -D @thumbsuck/vitest-axe
```

## Setup

### Import `@thumbsuck/vitest-axe/extend-expect` module

The simplest way to use this library is to import `@thumbsuck/vitest-axe/extend-expect`
from your [test setup file][test setup file].

```js
// vitest-setup.js
import "@thumbsuck/vitest-axe/extend-expect";
```

### Extend in test setup file

You can also import the matchers from `@thumbsuck/vitest-axe/matchers` then pass them to
Vitest's `expect.extend` method yourself:

```js
// vitest-setup.js
import * as matchers from "@thumbsuck/vitest-axe/matchers";
import { expect } from "vitest";
expect.extend(matchers);
```

### Extend in individual tests

```ts
import { expect } from "vitest";
import { axe } from "@thumbsuck/vitest-axe";
import { toHaveNoViolations } from "@thumbsuck/vitest-axe/matchers";

expect.extend({ toHaveNoViolations });

it("should have no axe violations", async () => {
	const html = "<html><!-- accessible markup! --></html>";
	expect(await axe(html)).toHaveNoViolations();
});
```

### With TypeScript

If you [imported the `@thumbsuck/vitest-axe/extend-expect` module](#import-thumbsuckvitest-axeextend-expect-module)
in your setup file, you should be good to go. Make sure your setup file is
[included in your `tsconfig.json`](https://www.typescriptlang.org/tsconfig#include).

If you do not import the `@thumbsuck/vitest-axe/extend-expect` module, you will need to augment Vitest's `Assertion` and `AsymmetricMatchersContaining` interfaces.

```ts
import "vitest";
import type { AxeMatchers } from "@thumbsuck/vitest-axe/matchers";

declare module "vitest" {
	export interface Assertion extends AxeMatchers {}
	export interface AsymmetricMatchersContaining extends AxeMatchers {}
}
```

Further reading:

- [Extending matchers in Vitest](https://vitest.dev/guide/extending-matchers.html)
- [Module augmentation in TypeScript](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation)

## Usage

```ts
import { axe } from "@thumbsuck/vitest-axe";

it("should demonstrate this matcher's usage", async () => {
	const render = () => '<img src="#"/>';
	// pass anything that outputs html to axe
	const html = render();
	expect(await axe(html)).toHaveNoViolations();
});
```

### Configuration

`configureAxe` returns an `axe` function with its own defaults. It does not
change the default `axe` or any other instance, so export it and import it in
your tests:

```ts
// test-utils/axe.ts
import { configureAxe } from "@thumbsuck/vitest-axe";

export const axe = configureAxe({
	// axe-core run options
	rules: { "image-alt": { enabled: false } },
	// axe-core `configure` options, such as custom rules and checks
	globalOptions: { rules: [{ id: "link-name", enabled: false }] },
});
```

Using an instance with `globalOptions` resets axe-core's configuration, so pass
settings here rather than calling axe-core's own `configure`.

<!-- prettier-ignore-start -->
[vitest]: https://vitest.dev/
[test setup file]: https://vitest.dev/config/#setupfiles
[version-badge]: https://img.shields.io/npm/v/@thumbsuck/vitest-axe.svg?style=flat-square
[package]: https://www.npmjs.com/package/@thumbsuck/vitest-axe
[license-badge]: https://img.shields.io/npm/l/@thumbsuck/vitest-axe.svg?style=flat-square
[license]: https://github.com/Thumbsuck/vitest-axe/blob/main/LICENSE
[github-watch-badge]: https://img.shields.io/github/watchers/Thumbsuck/vitest-axe.svg?style=social
[github-watch]: https://github.com/Thumbsuck/vitest-axe/watchers
<!-- prettier-ignore-end -->
