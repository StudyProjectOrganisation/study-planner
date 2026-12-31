import { render, screen } from "@testing-library/react";
import { FileText } from "lucide-react";
import { describe, expect, it } from "vitest";
import { FeatureCard } from "./FeatureCard";

const props = {
	icon: FileText,
	title: "Course PDFs",
	description: "Drop in a syllabus and get its topics extracted.",
};

describe("FeatureCard", () => {
	it("renders the wide variant by default", () => {
		render(<FeatureCard {...props} />);

		expect(screen.getByRole("heading", { name: props.title })).toBeTruthy();
		expect(screen.getByText(props.description)).toBeTruthy();
	});

	it("renders the tile variant with a + prefix and sr-only description", () => {
		render(<FeatureCard {...props} variant="tile" />);

		// The "+" is aria-hidden decoration, so the accessible name is the title.
		expect(screen.getByRole("heading", { name: props.title })).toBeTruthy();
		expect(screen.getByText(props.description)).toBeTruthy();
	});
});
