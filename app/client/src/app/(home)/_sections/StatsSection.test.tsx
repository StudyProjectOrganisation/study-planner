import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatsSection } from "./StatsSection";

describe("StatsSection", () => {
	it("renders the three block limits", () => {
		render(<StatsSection />);

		expect(screen.getByText("90 min")).toBeTruthy();
		expect(screen.getByText("15 min")).toBeTruthy();
		expect(screen.getByText("PDF")).toBeTruthy();
	});
});
