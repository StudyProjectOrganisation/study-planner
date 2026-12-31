import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProofSection } from "./ProofSection";

describe("ProofSection", () => {
	it("renders the badge, headline and the three-step list", () => {
		render(<ProofSection />);

		expect(screen.getByText("From syllabus to study session")).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Every course, in one calm plan" }),
		).toBeTruthy();
		expect(screen.getByText(/Extracts the topics/)).toBeTruthy();
		expect(screen.getByText(/builds balanced blocks/)).toBeTruthy();
	});
});
