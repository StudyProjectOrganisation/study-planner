import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomeLayout from "./layout";

describe("HomeLayout", () => {
	it("wraps children in navbar, main and footer", () => {
		render(
			<HomeLayout>
				<p>Page content</p>
			</HomeLayout>,
		);

		expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy();
		expect(screen.getByText("Page content")).toBeTruthy();
		expect(
			screen.getByText("© 2026 Study Planner. All rights reserved."),
		).toBeTruthy();
	});
});
