import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqSection } from "./FaqSection";

describe("FaqSection", () => {
	it("renders all five questions and expands the clicked one", () => {
		render(<FaqSection />);

		expect(
			screen.getByRole("heading", { name: "Questions, answered." }),
		).toBeTruthy();
		for (const question of [
			"What can I upload?",
			"How are time estimates made?",
			"What is a study block?",
			"Can I plan more than one course at once?",
			"Do I need to build the schedule myself?",
		]) {
			expect(screen.getByRole("heading", { name: question })).toBeTruthy();
		}

		fireEvent.click(
			screen.getByRole("heading", { name: "What is a study block?" }),
		);
		expect(
			screen.getByText(/A focused session of at most 90 minutes/),
		).toBeTruthy();
	});
});
