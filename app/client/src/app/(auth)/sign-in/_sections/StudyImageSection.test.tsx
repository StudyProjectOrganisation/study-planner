import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StudyImageSection } from "./StudyImageSection";

describe("StudyImageSection", () => {
	it("renders the decorative image and tagline", () => {
		const { container } = render(<StudyImageSection />);

		expect(
			screen.getByText(
				"Turn any syllabus into a study plan that fits your week.",
			),
		).toBeTruthy();
		const image = container.querySelector("img");
		expect(image?.getAttribute("src")).toContain("auth-abstract-art");
	});
});
