import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
	it("renders brand, link groups and copyright", () => {
		render(<Footer />);

		expect(
			screen.getByRole("link", { name: /Study Planner/ }).getAttribute("href"),
		).toBe("/");
		for (const group of ["Product", "Get started", "Source"]) {
			expect(screen.getByText(group)).toBeTruthy();
		}
		for (const label of [
			"Features",
			"How it works",
			"Preview",
			"FAQ",
			"Create an account",
			"Sign in",
		]) {
			expect(screen.getByRole("link", { name: label })).toBeTruthy();
		}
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
