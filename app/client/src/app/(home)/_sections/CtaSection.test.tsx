import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CtaSection } from "./CtaSection";

describe("CtaSection", () => {
	it("renders the call to action links", () => {
		render(<CtaSection />);

		expect(
			screen.getByRole("heading", {
				name: "Stop wondering what to study next.",
			}),
		).toBeTruthy();
		expect(
			screen
				.getByRole("link", { name: "Create my study plan" })
				.getAttribute("href"),
		).toBe("/sign-up");
		expect(
			screen
				.getByRole("link", { name: "Explore features" })
				.getAttribute("href"),
		).toBe("#features");
	});
});
