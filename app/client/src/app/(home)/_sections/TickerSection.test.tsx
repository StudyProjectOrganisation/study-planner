import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TickerSection } from "./TickerSection";

describe("TickerSection", () => {
	it("renders the three ticker bars with their category pills", () => {
		render(<TickerSection />);

		for (const label of [
			"Any course PDF",
			"Topics extracted",
			"A plan that fits",
		]) {
			expect(screen.getByText(label)).toBeTruthy();
		}
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText("Slide decks")).toBeTruthy();
		expect(screen.getByText("Progress")).toBeTruthy();
	});
});
