import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeaturesSection } from "./FeaturesSection";

describe("FeaturesSection", () => {
	it("renders all six features", () => {
		render(<FeaturesSection />);

		expect(
			screen.getByRole("heading", {
				name: "A planner that thinks like a study session.",
			}),
		).toBeTruthy();
		for (const title of [
			"Reads your course PDFs",
			"Estimates time per topic",
			"Connects related topics",
			"Builds balanced blocks",
			"Fits your week",
			"Always knows what's next",
		]) {
			expect(screen.getByRole("heading", { name: title })).toBeTruthy();
		}
	});
});
