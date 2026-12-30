import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileMenu } from "./MobileNavbar";

const items = [
	{ href: "#features", label: "Features" },
	{ href: "#faq", label: "FAQ" },
];

describe("MobileMenu", () => {
	it("starts closed and opens on toggle click", () => {
		render(<MobileMenu items={items} />);

		const toggle = screen.getByRole("button", { name: "Menu" });
		expect(toggle.getAttribute("aria-expanded")).toBe("false");
		// Hidden elements are excluded from the accessibility tree by default queries.
		expect(
			screen.getByRole("navigation", { name: "Mobile", hidden: true }),
		).toHaveProperty("hidden", true);

		fireEvent.click(toggle);

		expect(toggle.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByRole("navigation", { name: "Mobile" })).toHaveProperty(
			"hidden",
			false,
		);
		expect(
			screen.getByRole("link", { name: "Features" }).getAttribute("href"),
		).toBe("#features");
	});

	it("closes when a link is clicked", () => {
		render(<MobileMenu items={items} />);

		const toggle = screen.getByRole("button", { name: "Menu" });
		fireEvent.click(toggle);
		fireEvent.click(screen.getByRole("link", { name: "FAQ" }));

		expect(toggle.getAttribute("aria-expanded")).toBe("false");
	});

	it("closes on Escape and returns focus to the toggle", () => {
		render(<MobileMenu items={items} />);

		const toggle = screen.getByRole("button", { name: "Menu" });
		fireEvent.click(toggle);
		fireEvent.keyDown(document, { key: "Escape" });

		expect(toggle.getAttribute("aria-expanded")).toBe("false");
		expect(document.activeElement).toBe(toggle);
	});

	it("always offers a Sign in link", () => {
		render(<MobileMenu items={items} />);

		fireEvent.click(screen.getByRole("button", { name: "Menu" }));

		expect(
			screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
		).toBe("/sign-in");
	});
});
