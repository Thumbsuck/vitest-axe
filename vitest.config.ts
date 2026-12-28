import { defineConfig, configDefaults } from "vitest/config";

export default defineConfig({
	test: {
		environment: "jsdom",
		setupFiles: ["test/setupTests.ts"],
		watch: false,
		// Runs against the packed tarball instead, see test/package/run.sh.
		exclude: [...configDefaults.exclude, "test/package/**"],
		coverage: {
			include: ["**/*.test.{ts,js}"],
			exclude: [...configDefaults.exclude],
		},
	},
});
