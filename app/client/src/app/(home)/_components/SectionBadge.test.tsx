import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionBadge } from "./SectionBadge";

describe("SectionBadge", () => {
	it("renders blue by default and outlined-on-gradient when asked", () => {
		render(<SectionBadge>FAQs</SectionBadge>);
		expect(screen.getByText("FAQs").className).toContain("bg-primary");

		render(<SectionBadge variant="outlineLight">Features</SectionBadge>);
		expect(screen.getByText("Features").className).toContain("border-white/70");
	});
});
