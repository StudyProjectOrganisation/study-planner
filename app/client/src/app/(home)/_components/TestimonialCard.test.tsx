import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestimonialCard } from "./TestimonialCard";

describe("TestimonialCard", () => {
	it("renders name, role, rating and quote", () => {
		render(
			<TestimonialCard
				name="Alex Morgan"
				subtitle="Student, University of San Diego"
				rating="5.0"
				quote="Studying feels more structured now."
			/>,
		);

		expect(screen.getByRole("heading", { name: "Alex Morgan" })).toBeTruthy();
		expect(screen.getByText("Student, University of San Diego")).toBeTruthy();
		expect(screen.getByText("5.0")).toBeTruthy();
		expect(screen.getByText(/Studying feels more structured/)).toBeTruthy();
		expect(screen.getByText("AM")).toBeTruthy();
	});
});
