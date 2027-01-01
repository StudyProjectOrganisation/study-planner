import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
	it("renders a pulsing placeholder with the given classes", () => {
		const { container } = render(<Skeleton className="h-4 w-48" />);

		const skeleton = container.querySelector("[data-slot='skeleton']");
		expect(skeleton).not.toBeNull();
		expect(skeleton?.className).toContain("animate-pulse");
		expect(skeleton?.className).toContain("h-4");
		expect(skeleton?.className).toContain("w-48");
	});
});
