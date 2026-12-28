// @vitest-environment jsdom
import { expect, test } from "vitest";
import { axe, configureAxe } from "@thumbsuck/vitest-axe";
import "@thumbsuck/vitest-axe/extend-expect";

const accessible = '<main><h1>Title</h1><img src="#" alt="A cat" /></main>';
const missingAlt = '<main><h1>Title</h1><img src="#" /></main>';

test("passes accessible markup", async () => {
	expect(await axe(accessible)).toHaveNoViolations();
});

test("fails markup with a violation", async () => {
	const results = await axe(missingAlt);
	expect(results.violations.map((v) => v.id)).toEqual(["image-alt"]);
	expect(() => expect(results).toHaveNoViolations()).toThrow("image-alt");
});

test("applies configureAxe options", async () => {
	const configured = configureAxe({
		rules: { "image-alt": { enabled: false } },
	});
	expect(await configured(missingAlt)).toHaveNoViolations();
});
