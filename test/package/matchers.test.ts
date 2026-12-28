// @vitest-environment jsdom
import { expect, test } from "vitest";
import { axe } from "@thumbsuck/vitest-axe";
import * as matchers from "@thumbsuck/vitest-axe/matchers";

// Kept apart from extend-expect.test.ts so nothing else registers the matcher.
test("matchers work when extended by hand", async () => {
	expect(Object.keys(matchers)).toEqual(["toHaveNoViolations"]);
	expect.extend(matchers);
	const results = await axe('<main><h1>Title</h1><img src="#" /></main>');
	expect(() => expect(results).toHaveNoViolations()).toThrow("image-alt");
});
