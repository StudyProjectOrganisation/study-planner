import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ManifestoSection } from "./ManifestoSection";

describe("ManifestoSection", () => {
	it("renders the highlighted manifesto statement", () => {
		render(<ManifestoSection />);

		expect(screen.getByText("identify")).toBeTruthy();
		expect(screen.getByText("Start")).toBeTruthy();
		expect(screen.getByText("top scores.")).toBeTruthy();
		expect(screen.getByText(/Copying notes/)).toBeTruthy();
	});
});
