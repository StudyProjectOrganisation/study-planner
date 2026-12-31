import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LearnersSection } from "./LearnersSection";

describe("LearnersSection", () => {
	it("renders the Who we have helped bento cards", () => {
		render(<LearnersSection />);

		expect(screen.getByText("For every learner")).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: /Who we have helped/ }),
		).toBeTruthy();
		expect(screen.getByText("exam season")).toBeTruthy();
		expect(screen.getByText("Challenges")).toBeTruthy();
		expect(screen.getByText("University")).toBeTruthy();
		expect(screen.getByText("Students", { selector: "span" })).toBeTruthy();
		expect(screen.getByText("to keep track")).toBeTruthy();
		for (const chip of ["Anxiety", "Distraction", "ADHD", "Stress"]) {
			expect(screen.getByText(chip)).toBeTruthy();
		}
	});
});
