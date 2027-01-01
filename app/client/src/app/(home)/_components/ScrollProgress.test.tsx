import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScrollProgress } from "./ScrollProgress";

describe("ScrollProgress", () => {
	it("renders a hidden-from-at, fixed progress bar", () => {
		const { container } = render(<ScrollProgress />);

		const bar = container.querySelector('[aria-hidden="true"]');
		expect(bar).toBeTruthy();
		expect(bar?.className).toContain("fixed");
	});
});
