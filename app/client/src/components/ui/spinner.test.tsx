import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner";

describe("Spinner", () => {
	it("announces itself as a loading status", () => {
		render(<Spinner />);

		const spinner = screen.getByRole("status", { name: "Loading" });
		expect(spinner.getAttribute("class")).toContain("animate-spin");
	});

	it("accepts a custom size class", () => {
		render(<Spinner className="size-8" />);

		expect(screen.getByRole("status").getAttribute("class")).toContain(
			"size-8",
		);
	});
});
