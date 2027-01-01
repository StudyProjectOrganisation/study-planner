import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Reveal } from "./Reveal";

describe("Reveal", () => {
	it("renders its children", () => {
		render(
			<Reveal>
				<p>Appears on scroll</p>
			</Reveal>,
		);

		expect(screen.getByText("Appears on scroll")).toBeTruthy();
	});
});
