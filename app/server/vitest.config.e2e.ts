import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: {
		globals: true,
		root: "./",
		include: ["**/*.e2e-spec.ts"],
		env: {
			BASE_URL: "http://localhost:8000",
			BETTER_AUTH_URL: "http://localhost:8000",
			BETTER_AUTH_SECRET: "test-secret-with-at-least-32-characters",
		},
	},
});
