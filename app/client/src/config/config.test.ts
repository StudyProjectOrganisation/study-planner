import { describe, expect, it } from "vitest";
import { appConfig } from "./config";

describe("appConfig", () => {
	it("exposes nodeEnv and apiUrl from the environment", () => {
		expect(appConfig.nodeEnv).toBe(process.env.NODE_ENV);
		expect(appConfig.apiUrl).toBe(process.env.NEXT_PUBLIC_API_URL);
	});
});
