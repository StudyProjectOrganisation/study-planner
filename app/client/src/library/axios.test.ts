import { describe, expect, it } from "vitest";
import { appConfig } from "@/config/config";
import { api } from "./axios";

describe("api axios instance", () => {
	it("uses the configured API base URL", () => {
		expect(api.defaults.baseURL).toBe(appConfig.apiUrl);
	});

	it("exposes the axios request methods", () => {
		for (const method of ["get", "post", "put", "patch", "delete"] as const) {
			expect(typeof api[method]).toBe("function");
		}
	});
});
