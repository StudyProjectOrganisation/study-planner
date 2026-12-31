import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SubjectTicker } from "./SubjectTicker";

describe("SubjectTicker", () => {
	it("renders items either side of the highlighted pill", () => {
		render(
			<SubjectTicker
				before={["Eigenvalues", "Gradient descent"]}
				pill={{ label: "Any course PDF", tone: "blue" }}
				after={["Physics"]}
			/>,
		);

		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText("Physics")).toBeTruthy();
		const pill = screen.getByText("Any course PDF");
		expect(pill.className).toContain("bg-primary");
		expect(pill.className).toContain("rounded-full");
	});
});
