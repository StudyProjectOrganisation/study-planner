import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FaqSection } from "./FaqSection";

describe("FaqSection", () => {
	it("shows three questions first and reveals the rest with View more", () => {
		render(<FaqSection />);

		expect(
			screen.getByRole("heading", { name: /Frequently asked questions/ }),
		).toBeTruthy();
		expect(screen.getByText("What can I upload?")).toBeTruthy();
		expect(screen.getByText("What is a study block?")).toBeTruthy();
		expect(
			screen.queryByText("Do I need to build the schedule myself?"),
		).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "View more" }));

		expect(
			screen.getByText("Can I plan more than one course at once?"),
		).toBeTruthy();
		expect(
			screen.getByText("Do I need to build the schedule myself?"),
		).toBeTruthy();

		fireEvent.click(
			screen.getByRole("heading", { name: "What is a study block?" }),
		);
		expect(
			screen.getByText(/A focused session of at most 90 minutes/),
		).toBeTruthy();
	});
});
