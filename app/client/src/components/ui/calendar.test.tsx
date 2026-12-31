import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./calendar";

const may2026 = new Date(2026, 4, 1);

describe("Calendar", () => {
	it("renders the month grid with navigation buttons", () => {
		const { container } = render(
			<Calendar
				mode="single"
				defaultMonth={may2026}
				selected={new Date(2026, 4, 12)}
			/>,
		);

		expect(container.querySelector("[data-slot='calendar']")).not.toBeNull();
		expect(
			screen.getByRole("button", { name: "Go to the Previous Month" }),
		).toBeTruthy();
		expect(
			screen.getByRole("button", { name: "Go to the Next Month" }),
		).toBeTruthy();
		expect(screen.getByRole("button", { name: /May 12th, 2026/ })).toBeTruthy();
	});

	it("calls onSelect with the clicked day", () => {
		const onSelect = vi.fn();
		render(
			<Calendar mode="single" defaultMonth={may2026} onSelect={onSelect} />,
		);

		fireEvent.click(screen.getByRole("button", { name: /May 20th, 2026/ }));

		expect(onSelect).toHaveBeenCalledOnce();
		const [day] = onSelect.mock.calls[0] as [Date];
		expect(day.getFullYear()).toBe(2026);
		expect(day.getMonth()).toBe(4);
		expect(day.getDate()).toBe(20);
	});

	it("moves to the next month when the next button is clicked", () => {
		render(<Calendar mode="single" defaultMonth={may2026} />);

		fireEvent.click(
			screen.getByRole("button", { name: "Go to the Next Month" }),
		);

		expect(
			screen.getByRole("button", { name: /June 15th, 2026/ }),
		).toBeTruthy();
	});
});
