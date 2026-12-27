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

	it("The login with email and password should be true", async () => {
		const auth = await loadAuth("development");

		expect(auth.options.emailAndPassword?.enabled).toBe(true);
	});
});
