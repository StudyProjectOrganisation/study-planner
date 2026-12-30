import { render, screen } from "@testing-library/react";
import { FileText } from "lucide-react";
import { describe, expect, it } from "vitest";
import { FeatureCard, FeatureRow } from "./FeatureCard";

const props = {
	icon: FileText,
	title: "Reads your course PDFs",
	description: "Drop in a syllabus and get its topics extracted.",
};

describe("FeatureCard", () => {
	it("renders the compact variant by default", () => {
		render(<FeatureCard {...props} />);

		expect(screen.getByRole("heading", { name: props.title })).toBeTruthy();
		expect(screen.getByText(props.description)).toBeTruthy();
	});

	it("renders the featured variant", () => {
		render(<FeatureCard {...props} variant="featured" />);

		expect(screen.getByRole("heading", { name: props.title })).toBeTruthy();
		expect(screen.getByText(props.description)).toBeTruthy();
	});

	it("FeatureRow renders title and description in a list item", () => {
		render(
			<ul>
				<FeatureRow {...props} />
			</ul>,
		);

		expect(screen.getByRole("heading", { name: props.title })).toBeTruthy();
		expect(screen.getByRole("listitem")).toBeTruthy();
	});
});
