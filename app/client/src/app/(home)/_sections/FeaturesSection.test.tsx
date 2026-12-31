import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeaturesSection } from "./FeaturesSection";

describe("FeaturesSection", () => {
	it("renders the toolkit heading, tabs and mock windows", () => {
		render(<FeaturesSection />);

		expect(screen.getByRole("heading", { name: "Your toolkit" })).toBeTruthy();
		expect(screen.getByText("Features")).toBeTruthy();
		for (const tab of [
			"Course PDFs",
			"Time estimates",
			"Topic clusters",
			"Week plan",
			"What's next",
		]) {
			expect(screen.getByRole("button", { name: tab })).toBeTruthy();
		}
		// Default tab card
		expect(screen.getByText(/Drop in syllabi/)).toBeTruthy();
	});

	it("switches the feature card when a tab is clicked", async () => {
		render(<FeaturesSection />);

		fireEvent.click(screen.getByRole("button", { name: "Time estimates" }));

		expect(
			screen
				.getByRole("button", { name: "Time estimates" })
				.getAttribute("aria-pressed"),
		).toBe("true");
		// AnimatePresence(mode="wait") crossfades the card out before the new one mounts.
		expect(
			await screen.findByText(/Every topic gets a realistic study estimate/),
		).toBeTruthy();
	});
});
