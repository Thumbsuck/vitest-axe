import type AxeCore from "axe-core";
// Default import: Node cannot see named exports on axe-core's CommonJS build.
import axeCore from "axe-core";
import { isHTMLElement, isHTMLString } from "./utils";

const { configure, reset, run } = axeCore;

// Color contrast checking doesnt work in a jsdom environment. So we need to
// identify them and disable them by default.
const DEFAULT_SPEC = {
	rules: axeCore.getRules(["cat.color"]).map(({ ruleId: id }) => ({
		id,
		enabled: false,
	})),
} satisfies AxeCore.Spec;

// axe-core's configuration is global, so it is swapped when a run needs a
// different one. Instances without `globalOptions` share DEFAULT_SPEC.
configure(DEFAULT_SPEC);
let appliedSpec: AxeCore.Spec | undefined = DEFAULT_SPEC;

function applySpec(spec: AxeCore.Spec) {
	if (spec === appliedSpec) return;
	// Stays unset if `configure` throws, so the next run starts from a reset.
	appliedSpec = undefined;
	reset();
	configure(spec);
	appliedSpec = spec;
}

// axe-core cannot run concurrently, and each run may replace the document body,
// so every run waits for the previous one to settle.
let lastRun: Promise<unknown> = Promise.resolve();

function assertHTML(html: unknown): asserts html is HTMLElement | string {
	if (isHTMLElement(html) || isHTMLString(html)) return;

	if (typeof html === "string") {
		throw new Error(`html parameter ("${html}") has no elements`);
	}

	throw new Error(`html parameter should be an HTML string or an HTML element`);
}

/**
 * Converts a HTML string or HTML element to a mounted HTML element.
 * @param html HTML element or a HTML string
 * @returns HTML element and a function to restore the document
 */
function mount(html: HTMLElement | string): [HTMLElement, () => void] {
	if (isHTMLElement(html)) {
		if (document.body.contains(html)) {
			return [html, () => undefined];
		}
		html = html.outerHTML;
	}

	let originalHTML = document.body.innerHTML;
	function restore() {
		document.body.innerHTML = originalHTML;
	}

	document.body.innerHTML = html;
	return [document.body, restore];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return Object.prototype.toString.call(value) === "[object Object]";
}

/**
 * Deep merges options into a new object. Nested objects are always copied,
 * because axe-core mutates the options it receives. Arrays are replaced.
 */
function mergeOptions(
	...sources: Array<object | null | undefined>
): Record<string, unknown> {
	const result: Record<string, unknown> = {};
	for (const source of sources) {
		if (source == null) continue;
		for (const [key, value] of Object.entries(source)) {
			if (value === undefined) continue;
			const current = result[key];
			result[key] = isPlainObject(value)
				? mergeOptions(isPlainObject(current) ? current : {}, value)
				: value;
		}
	}
	return result;
}

/**
 * Small wrapper for axe-core#run that enables promises, default options and
 * injects html to be tested
 *
 * @param options default options to use in all instances
 *   - `globalOptions`: axe-core configuration for this instance only (See
 *     https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#api-name-axeconfigure)
 *   - Any other property will be passed as the runner configuration (See
 *     https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#options-parameter)
 * @returns Instance of axe
 */
function configureAxe(
	options: AxeCore.RunOptions & {
		globalOptions?: AxeCore.Spec;
		impactLevels?: Array<AxeCore.ImpactValue>;
	} = {},
): (
	html: Element | string,
	additionalOptions?: AxeCore.RunOptions,
) => Promise<AxeCore.AxeResults> {
	let { globalOptions, ...runnerOptions } = options;

	const spec: AxeCore.Spec = globalOptions
		? {
				...globalOptions,
				rules: [...DEFAULT_SPEC.rules, ...(globalOptions.rules ?? [])],
			}
		: DEFAULT_SPEC;

	/**
	 * Small wrapper for axe-core#run that enables promises, default options and
	 * injects html to be tested
	 *
	 * @param html requires a html string to be injected into the body
	 * @param additionalOptions aXe options to merge with default options
	 * @returns Promise that will resolve with axe-core#run results object
	 */
	return function axe(
		html: Element | string,
		additionalOptions: AxeCore.RunOptions = {},
	): Promise<AxeCore.AxeResults> {
		assertHTML(html);
		let options: AxeCore.RunOptions = mergeOptions(
			runnerOptions,
			additionalOptions,
		);

		const result = lastRun.then(async () => {
			applySpec(spec);
			const [element, restore] = mount(html);
			try {
				return await run(element, options);
			} finally {
				restore();
			}
		});
		// A failed run must not block the ones queued after it.
		lastRun = result.catch(() => undefined);
		return result;
	};
}

const axe = configureAxe();
export { configureAxe, axe };
export type { AxeCore };
