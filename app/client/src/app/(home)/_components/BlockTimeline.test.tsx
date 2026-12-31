import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlockTimeline } from "./BlockTimeline";

describe("BlockTimeline", () => {
	it("shows focus blocks separated by a break", () => {
		render(<BlockTimeline />);

		expect(
			screen.getByRole("heading", { name: "Focus blocks that fit" }),
		).toBeTruthy();
		expect(screen.getAllByText("45 min focus")).toHaveLength(2);
		expect(screen.getByText("15m break")).toBeTruthy();
	});
});
