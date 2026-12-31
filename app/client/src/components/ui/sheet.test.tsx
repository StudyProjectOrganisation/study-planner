import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "./sheet";

function SampleSheet({
	side,
	showCloseButton,
}: {
	side?: "top" | "right" | "bottom" | "left";
	showCloseButton?: boolean;
}) {
	return (
		<Sheet>
			<SheetTrigger>Open sheet</SheetTrigger>
			<SheetContent side={side} showCloseButton={showCloseButton}>
				<SheetHeader>
					<SheetTitle>Study plan</SheetTitle>
					<SheetDescription>Your week at a glance.</SheetDescription>
				</SheetHeader>
				<p>Sheet body</p>
				<SheetFooter>Footer actions</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}

describe("Sheet", () => {
	it("keeps its content hidden until the trigger is clicked", () => {
		render(<SampleSheet />);

		expect(screen.queryByRole("dialog")).toBeNull();
		expect(screen.queryByText("Sheet body")).toBeNull();
		expect(
			screen
				.getByRole("button", { name: "Open sheet" })
				.getAttribute("aria-expanded"),
		).toBe("false");

		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		const dialog = screen.getByRole("dialog");
		expect(dialog.getAttribute("data-slot")).toBe("sheet-content");
		expect(screen.getByText("Study plan")).toBeTruthy();
		expect(screen.getByText("Your week at a glance.")).toBeTruthy();
		expect(screen.getByText("Sheet body")).toBeTruthy();
		// The background (including the trigger) is inert while open.
		expect(
			screen
				.getByRole("button", { name: "Open sheet", hidden: true })
				.getAttribute("aria-expanded"),
		).toBe("true");
	});

	it("renders header and footer slots inside the content", () => {
		const { container } = render(<SampleSheet />);
		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		for (const slot of [
			"sheet-overlay",
			"sheet-header",
			"sheet-title",
			"sheet-description",
			"sheet-footer",
		]) {
			expect(document.querySelector(`[data-slot='${slot}']`)).not.toBeNull();
		}
		expect(container.querySelector("[data-slot='sheet-footer']")).toBeNull();
	});

	it("defaults to the right side and accepts a custom side", () => {
		const { rerender } = render(<SampleSheet />);
		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		expect(screen.getByRole("dialog").getAttribute("data-side")).toBe("right");

		rerender(<SampleSheet side="left" />);
		expect(screen.getByRole("dialog").getAttribute("data-side")).toBe("left");
	});

	it("closes from the close button", () => {
		render(<SampleSheet />);
		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		fireEvent.click(screen.getByRole("button", { name: "Close" }));

		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("closes on Escape", () => {
		render(<SampleSheet />);
		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		fireEvent.keyDown(document, { key: "Escape" });

		expect(screen.queryByRole("dialog")).toBeNull();
	});

	it("hides the close button when showCloseButton is false", () => {
		render(<SampleSheet showCloseButton={false} />);
		fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));

		expect(screen.queryByRole("dialog")).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
	});
});
