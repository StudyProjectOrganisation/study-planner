import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestimonialsSection } from "./TestimonialsSection";

describe("TestimonialsSection", () => {
	it("renders the first testimonial and cycles with the arrows", async () => {
		render(<TestimonialsSection />);

		expect(
			screen.getByRole("heading", { name: /What people are saying/ }),
		).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Alex Morgan" })).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Next testimonial" }));
		// AnimatePresence slides the old card out before the new one mounts.
		expect(
			await screen.findByRole("heading", { name: "Priya Nair" }),
		).toBeTruthy();

		fireEvent.click(
			screen.getByRole("button", { name: "Previous testimonial" }),
		);
		expect(
			await screen.findByRole("heading", { name: "Alex Morgan" }),
		).toBeTruthy();
	});
});
