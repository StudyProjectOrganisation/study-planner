import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroPlanPreview } from "./HeroPlanPreview";

describe("HeroPlanPreview", () => {
	it("shows the sample weekly plan with sessions, breaks and chips", () => {
		render(<HeroPlanPreview />);

		expect(screen.getByText("Your study plan")).toBeTruthy();
		expect(screen.getByText("Tuesday, May 12")).toBeTruthy();
		expect(screen.getByText("Eigenvalues & eigenvectors")).toBeTruthy();
		expect(screen.getByText("15 min break")).toBeTruthy();
		expect(screen.getByText("Gradient descent")).toBeTruthy();
		expect(screen.getByText("18 topics extracted")).toBeTruthy();
		expect(
			screen.getByText("Sample plan — illustrative data, not a live account."),
		).toBeTruthy();
	});
});
