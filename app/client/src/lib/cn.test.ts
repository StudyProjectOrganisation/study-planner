import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
	it("joins class names", () => {
		expect(cn("text-sm", "font-medium")).toBe("text-sm font-medium");
	});

	it("drops falsy values", () => {
		expect(cn("text-sm", false, undefined, null, "font-medium")).toBe(
			"text-sm font-medium",
		);
	});

	it("resolves conflicting tailwind classes in favour of the last one", () => {
		expect(cn("p-2", "p-4")).toBe("p-4");
	});
});
