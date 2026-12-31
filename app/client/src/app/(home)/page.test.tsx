import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "./page";

describe("Home page", () => {
	it("renders every section in order", () => {
		render(<Page />);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
			"study plan",
		);
		expect(screen.getByText("Any course PDF")).toBeTruthy();
		expect(screen.getByText("identify")).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Every course, in one calm plan" }),
		).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Your toolkit" })).toBeTruthy();
		expect(screen.getByText(/Three steps from syllabus/)).toBeTruthy();
		expect(
			screen.getByRole("heading", {
				name: /Everything in one calm, clear view/,
			}),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: /Who we have helped/ }),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: /What people are saying/ }),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: /Frequently asked questions/ }),
		).toBeTruthy();
	});
});
