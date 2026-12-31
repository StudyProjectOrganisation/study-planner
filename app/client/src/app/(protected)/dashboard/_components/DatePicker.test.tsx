import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

describe("DatePicker", () => {
	it("shows the formatted selected date on the trigger", () => {
		render(<DatePicker value="2026-05-12" onChange={vi.fn()} />);

		expect(
			screen.getByRole("button", { name: /Tue, May 12, 2026/ }),
		).toBeTruthy();
	});

	it("reports the picked day as a YYYY-MM-DD key", async () => {
		const onChange = vi.fn();
		render(<DatePicker value="2026-05-12" onChange={onChange} />);

		fireEvent.click(screen.getByRole("button", { name: /Tue, May 12, 2026/ }));
		fireEvent.click(
			await screen.findByRole("button", { name: /May 20th, 2026/ }),
		);

		expect(onChange).toHaveBeenCalledWith("2026-05-20");
	});

	it("labels the trigger Jump to date when nothing is selected", () => {
		render(<DatePicker onChange={vi.fn()} />);

		expect(screen.getByRole("button", { name: "Jump to date" })).toBeTruthy();
	});
});
