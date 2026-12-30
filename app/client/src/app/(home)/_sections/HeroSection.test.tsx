import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroSection } from "./HeroSection";

describe("HeroSection", () => {
	it("renders the headline, CTAs and reassurances", () => {
		render(<HeroSection />);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
			"study plan",
		);
		expect(
			screen
				.getByRole("link", { name: /Plan my semester/ })
				.getAttribute("href"),
		).toBe("/sign-up");
		expect(
			screen
				.getByRole("link", { name: "See how it works" })
				.getAttribute("href"),
		).toBe("#how-it-works");
		for (const item of [
			"Built from your own course PDFs",
			"Realistic time estimates",
			"Balanced study blocks",
		]) {
			expect(screen.getByText(item)).toBeTruthy();
		}
	});
});
