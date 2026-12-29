import { describe, expect, it } from "vitest";
import { configureAxe, axe } from "../src/index";

describe("axe", () => {
	const failingHtmlExample = `
     <html>
       <body>
         <a href="#"></a>
       </body>
     </html>
    `;

	const failingExtendedHtmlExample = `
     <html>
       <body>
         <a href="#"></a>
         <img src="#"/>
       </body>
     </html>
    `;

	const goodHtmlExample = `
     <html>
       <body>
        <main>
         <a href="http://gov.uk">Visit GOV.UK</a>
        </main>
       </body>
     </html>
    `;

	const linkNameAxe = configureAxe({
		rules: {
			"link-name": { enabled: false },
		},
	});

	it("can be configured for global configs", async () => {
		const results = await linkNameAxe(failingHtmlExample);
		expect(results.violations).toEqual([]);
	});

	it("can pass in merged configurations to configured axe", async () => {
		const results = await linkNameAxe(failingExtendedHtmlExample, {
			rules: {
				"image-alt": { enabled: false },
				region: { enabled: false },
			},
		});
		expect(results.violations).toEqual([]);
	});

	it("returns an axe results object", async () => {
		const results = await axe(failingHtmlExample);
		expect(typeof results).toBe("object");
		expect(typeof results.violations).toBe("object");
	});

	it("should not mutate the content of document.body permanently", async () => {
		const el = document.body.appendChild(document.createElement("div"));
		await axe(goodHtmlExample);
		expect(document.body.childElementCount).toBe(1);
		expect(document.body.firstChild).toEqual(el);
	});

	it("returns violations for failing html example", async () => {
		const results = await axe(failingHtmlExample);
		const violation = results.violations[0];
		expect(violation.id).toBe("link-name");
		expect(violation.description).toBe("Ensure links have discernible text");
	});

	it("can ignore allowed failures", async () => {
		const results = await axe(failingHtmlExample, {
			rules: {
				"link-name": { enabled: false },
			},
		});
		expect(results.violations).toEqual([]);
	});

	it("returns no violations for a good html example", async () => {
		const results = await axe(goodHtmlExample);
		expect(results.violations).toEqual([]);
	});

	it("throws if input is not a string, vue element, react element, or react testing library render", () => {
		expect(() => {
			// @ts-expect-error
			axe({});
		}).toThrow("html parameter should be an HTML string or an HTML element");
	});

	it("throws with non-html input", () => {
		expect(() => {
			axe("Hello, World");
		}).toThrow('html parameter ("Hello, World") has no elements');
	});

	it("should not mutate previous options", async () => {
		let results = await axe(failingHtmlExample, {
			rules: {
				"link-name": { enabled: false },
			},
		});
		expect(results.violations).toEqual([]);

		const configuredAxe = configureAxe({
			rules: {
				"link-name": { enabled: false },
			},
		});

		results = await configuredAxe(failingHtmlExample, {
			rules: {
				"link-name": { enabled: false },
			},
		});
		expect(results.violations).toEqual([]);

		results = await axe(failingHtmlExample);
		const violation = results.violations[0];
		expect(violation.id).toBe("link-name");
		expect(violation.description).toBe("Ensure links have discernible text");
	});

	it("merges settings for the same rule instead of replacing the rules object", async () => {
		const results = await linkNameAxe(failingExtendedHtmlExample, {
			rules: { "image-alt": { enabled: false } },
		});
		expect(results.toolOptions.rules).toEqual({
			"link-name": { enabled: false },
			"image-alt": { enabled: false },
		});
	});

	it("keeps the default when an additional option is undefined", async () => {
		const results = await linkNameAxe(failingHtmlExample, {
			rules: undefined,
		});
		expect(results.violations).toEqual([]);
	});

	it("falls back to the defaults when additional options are null", async () => {
		// @ts-expect-error plain JS callers can pass null
		const results = await linkNameAxe(failingHtmlExample, null);
		expect(results.violations).toEqual([]);
	});

	it("does not mutate the caller's options objects", async () => {
		// axe-core rewrites `runOnly` in place on the options it receives
		const defaults = {
			runOnly: { type: "rule" as const, value: ["link-name"] },
		};
		const additional = {
			runOnly: { type: "rule" as const, value: ["image-alt"] },
		};
		const before = structuredClone({ defaults, additional });
		// @ts-expect-error `value` is an alias axe-core accepts but does not type
		const configuredAxe = configureAxe(defaults);
		await configuredAxe(failingHtmlExample);
		// @ts-expect-error
		await configuredAxe(failingHtmlExample, additional);
		expect({ defaults, additional }).toEqual(before);
	});

	it("replaces array options instead of merging them by index", async () => {
		const configuredAxe = configureAxe({
			runOnly: ["link-name", "image-alt"],
		});
		const results = await configuredAxe(failingExtendedHtmlExample, {
			runOnly: ["link-name"],
		});
		expect(results.violations.map(({ id }) => id)).toEqual(["link-name"]);
	});

	it("queues simultaneous calls so each scans its own markup", async () => {
		document.body.innerHTML = "<p>original</p>";
		const [failing, good] = await Promise.all([
			axe(failingHtmlExample),
			axe(goodHtmlExample),
		]);
		expect(failing.violations.map(({ id }) => id)).toContain("link-name");
		expect(good.violations).toEqual([]);
		expect(document.body.innerHTML).toBe("<p>original</p>");
	});

	it("rejects and restores the document when a run fails, without blocking the next", async () => {
		document.body.innerHTML = "<p>original</p>";
		const failed = axe(goodHtmlExample, {
			runOnly: { type: "rule", values: ["not-a-rule"] },
		});
		const next = axe(failingHtmlExample);
		await expect(failed).rejects.toThrow("unknown rule `not-a-rule`");
		expect((await next).violations.map(({ id }) => id)).toContain("link-name");
		expect(document.body.innerHTML).toBe("<p>original</p>");
	});

	it("rejects when a custom reporter throws, without blocking the next run", async () => {
		const brokenAxe = configureAxe({
			globalOptions: {
				reporter: () => {
					throw new Error("broken reporter");
				},
			},
		});
		await expect(brokenAxe(goodHtmlExample)).rejects.toThrow("broken reporter");
		expect((await axe(goodHtmlExample)).violations).toEqual([]);
	});

	it("keeps globalOptions to the instance they were given to", async () => {
		const withoutLinkName = configureAxe({
			globalOptions: { rules: [{ id: "link-name", enabled: false }] },
		});
		const ids = async (run: typeof axe) =>
			(await run(failingHtmlExample)).violations.map(({ id }) => id);

		expect(await ids(axe)).toContain("link-name");
		expect(await Promise.all([ids(withoutLinkName), ids(axe)])).toEqual([
			expect.not.arrayContaining(["link-name"]),
			expect.arrayContaining(["link-name"]),
		]);
		expect(await ids(withoutLinkName)).not.toContain("link-name");
	});

	it("rejects invalid globalOptions every time, without affecting other instances", async () => {
		const invalidAxe = configureAxe({
			// @ts-expect-error a check needs an id
			globalOptions: { checks: [{}] },
		});
		await expect(invalidAxe(goodHtmlExample)).rejects.toThrow("at least an id");
		await expect(invalidAxe(goodHtmlExample)).rejects.toThrow("at least an id");
		expect((await axe(goodHtmlExample)).violations).toEqual([]);
	});
});
