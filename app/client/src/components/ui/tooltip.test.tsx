import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./tooltip";

function SampleTooltip({
	side,
	align,
}: {
	side?: "top" | "right" | "bottom" | "left";
	align?: "start" | "center" | "end";
}) {
	return (
		<TooltipProvider>
			<Tooltip>
				<TooltipTrigger>Save plan</TooltipTrigger>
				<TooltipContent side={side} align={align}>
					Saves your current plan
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

describe("Tooltip", () => {
	it("renders the trigger without showing the content", () => {
		render(<SampleTooltip />);

		expect(screen.getByRole("button", { name: "Save plan" })).toBeTruthy();
		expect(screen.queryByText("Saves your current plan")).toBeNull();
	});

	it("shows its content when the trigger is focused", async () => {
		render(<SampleTooltip />);

		fireEvent.focus(screen.getByRole("button", { name: "Save plan" }));

		const content = await screen.findByText("Saves your current plan");
		expect(content.getAttribute("data-slot")).toBe("tooltip-content");
	});

	it("renders the content on the requested side and alignment", async () => {
		render(<SampleTooltip side="right" align="start" />);

		fireEvent.focus(screen.getByRole("button", { name: "Save plan" }));

		const content = await screen.findByText("Saves your current plan");
		expect(content.getAttribute("data-side")).toBe("right");
		expect(content.getAttribute("data-align")).toBe("start");
	});
});
