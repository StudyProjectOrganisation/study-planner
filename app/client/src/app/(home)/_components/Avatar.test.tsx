import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
	it("shows the initials of the name, hidden from assistive tech", () => {
		render(<Avatar name="Amara Chen" tone={1} />);

		const el = screen.getByText("AC");
		expect(el.getAttribute("aria-hidden")).toBe("true");
		expect(el.className).toContain("rounded-full");
	});
});
