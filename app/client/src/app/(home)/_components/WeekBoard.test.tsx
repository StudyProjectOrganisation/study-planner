import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WeekBoard } from "./WeekBoard";

describe("WeekBoard", () => {
	it("spreads study blocks across five weekdays", () => {
		render(<WeekBoard />);

		expect(
			screen.getByRole("heading", { name: "Your week, balanced" }),
		).toBeTruthy();
		expect(screen.getByText("Week 6")).toBeTruthy();
		for (const day of ["Mon", "Tue", "Wed", "Thu", "Fri"]) {
			expect(screen.getByText(day)).toBeTruthy();
		}
		for (const topic of [
			"Eigenvalues",
			"SQL joins",
			"Probability",
			"Weekly review",
		]) {
			expect(screen.getByText(topic)).toBeTruthy();
		}
	});
});
