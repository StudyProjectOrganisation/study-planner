import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
	it("renders brand, footer nav and copyright", () => {
		render(<Footer />);

		expect(
			screen.getByRole("link", { name: /study planner/i }).getAttribute("href"),
		).toBe("/");
		expect(screen.getByRole("navigation", { name: "Footer" })).toBeTruthy();
		for (const label of ["Features", "How it works", "Preview", "FAQ"]) {
			expect(screen.getByRole("link", { name: label })).toBeTruthy();
		}
		expect(screen.getByText("Privacy Policy")).toBeTruthy();
		expect(screen.getByText("Terms and Conditions")).toBeTruthy();
		expect(
			screen.getByText("© 2026 Study Planner. All rights reserved."),
		).toBeTruthy();
	});

	it("opens the external GitHub link in a new tab", () => {
		render(<Footer />);

		const github = screen.getByRole("link", { name: /GitHub repository/ });
		expect(github.getAttribute("href")).toBe(
			"https://github.com/StudyProjectOrganisation/study-planner",
		);
		expect(github.getAttribute("target")).toBe("_blank");
		expect(github.getAttribute("rel")).toContain("noopener");
	});
});
