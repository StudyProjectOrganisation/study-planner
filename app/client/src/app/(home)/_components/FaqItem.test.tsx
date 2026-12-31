import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqItem } from "./FaqItem";

describe("FaqItem", () => {
	it("renders the question collapsed and expands the answer on click", () => {
		const { container } = render(
			<FaqItem
				question="What can I upload?"
				answer="Course PDFs and slide decks."
			/>,
		);

		const details = container.querySelector("details");
		expect(details?.hasAttribute("open")).toBe(false);
		expect(
			screen.getByRole("heading", { name: "What can I upload?" }),
		).toBeTruthy();

		fireEvent.click(screen.getByText("What can I upload?"));

		expect(details?.hasAttribute("open")).toBe(true);
		expect(screen.getByText("Course PDFs and slide decks.")).toBeTruthy();
	});
});
