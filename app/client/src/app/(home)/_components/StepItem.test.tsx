import { render, screen } from "@testing-library/react";
import { Upload } from "lucide-react";
import { describe, expect, it } from "vitest";
import { StepItem } from "./StepItem";

describe("StepItem", () => {
	it("renders number, title, description and detail", () => {
		render(
			<ol>
				<StepItem
					number="01"
					icon={Upload}
					title="Upload your materials"
					description="Add the PDFs you already have."
					detail="PDF in, topics out"
				/>
			</ol>,
		);

		expect(screen.getByText("01")).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Upload your materials" }),
		).toBeTruthy();
		expect(screen.getByText("Add the PDFs you already have.")).toBeTruthy();
		expect(screen.getByText("PDF in, topics out")).toBeTruthy();
	});
});
