import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HowItWorksSection } from "./HowItWorksSection";

describe("HowItWorksSection", () => {
	it("renders the three steps", () => {
		render(<HowItWorksSection />);

		expect(
			screen.getByRole("heading", {
				name: "Three steps from syllabus to study session.",
			}),
		).toBeTruthy();
		for (const step of [
			"Upload your materials",
			"Get realistic time estimates",
			"Follow a balanced plan",
		]) {
			expect(screen.getByRole("heading", { name: step })).toBeTruthy();
		}
		// 3 step items plus the 3 "Built into every plan" perks.
		expect(screen.getAllByRole("listitem")).toHaveLength(6);
	});
});
