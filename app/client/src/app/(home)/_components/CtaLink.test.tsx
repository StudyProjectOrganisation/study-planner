import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CtaLink } from "./CtaLink";

describe("CtaLink", () => {
	it("renders a link with the href and children", () => {
		render(<CtaLink href="/sign-up">Create my study plan</CtaLink>);

		const link = screen.getByRole("link", { name: "Create my study plan" });
		expect(link.getAttribute("href")).toBe("/sign-up");
		expect(link.className).toContain("bg-primary");
		expect(link.className).toContain("h-11");
	});

	it.each([
		["outline", "border-outline-strong"],
		["ghost", "bg-surface-container-low"],
	] as const)("applies the %s variant styles", (variant, className) => {
		render(
			<CtaLink href="#features" variant={variant}>
				{variant}
			</CtaLink>,
		);

		expect(screen.getByRole("link").className).toContain(className);
	});

	it("applies the small size", () => {
		render(
			<CtaLink href="/sign-up" size="sm">
				Create plan
			</CtaLink>,
		);

		expect(screen.getByRole("link").className).toContain("h-9");
	});
});
