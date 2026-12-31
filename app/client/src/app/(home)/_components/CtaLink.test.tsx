import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CtaLink } from "./CtaLink";

describe("CtaLink", () => {
	it("renders a blue pill link by default", () => {
		render(<CtaLink href="/sign-up">Get started</CtaLink>);

		const link = screen.getByRole("link", { name: "Get started" });
		expect(link.getAttribute("href")).toBe("/sign-up");
		expect(link.className).toContain("bg-primary");
		expect(link.className).toContain("rounded-full");
		expect(link.className).toContain("h-11");
	});

	it.each([
		["dark", "bg-inverse-surface"],
		["outline", "border-inverse-surface"],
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
