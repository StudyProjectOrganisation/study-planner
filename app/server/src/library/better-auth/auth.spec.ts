import { afterEach, describe, expect, it, vi } from "vitest";

async function loadAuth(nodeEnv: string) {
	vi.resetModules();
	vi.stubEnv("NODE_ENV", nodeEnv);
	vi.stubEnv("BETTER_AUTH_URL", "http://localhost:8000");
	const { auth } = await import("./auth.js");
	return auth;
}

describe("auth config", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("enables email and password login in development", async () => {
		const auth = await loadAuth("development");

		expect(auth.options.emailAndPassword?.enabled).toBe(true);
	});

	it("disables email and password login in production", async () => {
		const auth = await loadAuth("production");

		expect(auth.options.emailAndPassword?.enabled).toBe(false);
	});
});
