import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Highlight } from "./Highlight";

describe("Highlight", () => {
	it("renders children with the yellow marker by default", () => {
		render(<Highlight>study plan</Highlight>);

		const el = screen.getByText("study plan");
		expect(el.className).toContain("bg-highlight-yellow");
	});

	it.each([
		["orange", "bg-highlight-orange"],
		["blue", "bg-primary"],
		["teal", "bg-highlight-teal"],
		["peach", "bg-highlight-peach"],
	] as const)("applies the %s tone", (tone, className) => {
		render(<Highlight tone={tone}>{tone}</Highlight>);

		expect(screen.getByText(tone).className).toContain(className);
	});
});
