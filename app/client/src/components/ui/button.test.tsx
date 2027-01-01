import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
	it("renders its children as a button and fires clicks", () => {
		const onClick = vi.fn();
		render(<Button onClick={onClick}>Save</Button>);

		fireEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(onClick).toHaveBeenCalledOnce();
	});

	it("does not fire clicks while disabled", () => {
		const onClick = vi.fn();
		render(
			<Button disabled onClick={onClick}>
				Save
			</Button>,
		);

		const button = screen.getByRole("button", { name: "Save" });
		fireEvent.click(button);

		expect(onClick).not.toHaveBeenCalled();
		expect(button).toHaveProperty("disabled", true);
	});

	it.each([
		["default", "bg-primary"],
		["outline", "border-border"],
		["secondary", "bg-secondary"],
		["ghost", "hover:bg-muted"],
		["destructive", "text-destructive"],
		["link", "underline-offset-4"],
	] as const)("applies the %s variant styles", (variant, className) => {
		render(<Button variant={variant}>{variant}</Button>);

		expect(screen.getByRole("button").className).toContain(className);
	});

	it.each([
		["xs", "h-6"],
		["sm", "h-7"],
		["default", "h-8"],
		["lg", "h-9"],
		["icon", "size-8"],
	] as const)("applies the %s size styles", (size, className) => {
		render(<Button size={size}>Size</Button>);

		expect(screen.getByRole("button").className).toContain(className);
	});
});
