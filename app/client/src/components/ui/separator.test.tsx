import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Separator } from "./separator";

describe("Separator", () => {
	it("renders a horizontal separator by default", () => {
		const { container } = render(<Separator />);

		const separator = container.querySelector("[data-slot='separator']");
		expect(separator).not.toBeNull();
		expect(separator?.getAttribute("aria-orientation")).toBe("horizontal");
	});

	it("renders a vertical separator when requested", () => {
		const { container } = render(
			<Separator orientation="vertical" className="h-8" />,
		);

		const separator = container.querySelector("[data-slot='separator']");
		expect(separator?.getAttribute("aria-orientation")).toBe("vertical");
		expect(separator?.className).toContain("h-8");
	});

	it("sits between content", () => {
		render(
			<div>
				<p>Above</p>
				<Separator />
				<p>Below</p>
			</div>,
		);

		expect(screen.getByText("Above")).toBeTruthy();
		expect(screen.getByText("Below")).toBeTruthy();
	});
});
