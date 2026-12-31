import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "./card";

function SampleCard({ size }: { size?: "default" | "sm" }) {
	return (
		<Card size={size}>
			<CardHeader>
				<CardTitle>Study plan</CardTitle>
				<CardDescription>Your week at a glance.</CardDescription>
				<CardAction>
					<button type="button">Edit</button>
				</CardAction>
			</CardHeader>
			<CardContent>18 topics estimated.</CardContent>
			<CardFooter>
				<button type="button">Open plan</button>
			</CardFooter>
		</Card>
	);
}

describe("Card", () => {
	it("renders header, content and footer slots", () => {
		const { container } = render(<SampleCard />);

		expect(screen.getByText("Study plan")).toBeTruthy();
		expect(screen.getByText("Your week at a glance.")).toBeTruthy();
		expect(screen.getByText("18 topics estimated.")).toBeTruthy();
		expect(screen.getByRole("button", { name: "Open plan" })).toBeTruthy();
		for (const slot of [
			"card",
			"card-header",
			"card-title",
			"card-description",
			"card-action",
			"card-content",
			"card-footer",
		]) {
			expect(container.querySelector(`[data-slot='${slot}']`)).not.toBeNull();
		}
	});

	it("defaults to the default size and accepts the small size", () => {
		const { container, rerender } = render(<SampleCard />);
		expect(
			container.querySelector("[data-slot='card']")?.getAttribute("data-size"),
		).toBe("default");

		rerender(<SampleCard size="sm" />);
		expect(
			container.querySelector("[data-slot='card']")?.getAttribute("data-size"),
		).toBe("sm");
	});
});
