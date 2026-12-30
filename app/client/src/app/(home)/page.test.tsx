import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "./page";

describe("Home page", () => {
	it("renders every section in order", () => {
		render(<Page />);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toContain(
			"study plan",
		);
		expect(screen.getByText("90 min")).toBeTruthy();
		expect(
			screen.getByRole("heading", {
				name: "A planner that thinks like a study session.",
			}),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", {
				name: "Three steps from syllabus to study session.",
			}),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", {
				name: "Everything in one calm, clear view.",
			}),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Questions, answered." }),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", {
				name: "Stop wondering what to study next.",
			}),
		).toBeTruthy();
	});
});
