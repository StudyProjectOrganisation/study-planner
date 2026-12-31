import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Navbar } from "./Navbar";

describe("Navbar", () => {
	it("renders brand, primary navigation and sign in pill", () => {
		render(<Navbar />);

		expect(
			screen.getByRole("link", { name: /study planner/i }).getAttribute("href"),
		).toBe("/");
		expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy();
		for (const label of ["Features", "How it works", "Preview", "FAQ"]) {
			expect(screen.getByRole("link", { name: label })).toBeTruthy();
		}
		expect(
			screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
		).toBe("/sign-in");
	});

	it("renders the mobile menu toggle", () => {
		render(<Navbar />);

		expect(
			screen
				.getByRole("button", { name: "Menu" })
				.getAttribute("aria-expanded"),
		).toBe("false");
	});
});
