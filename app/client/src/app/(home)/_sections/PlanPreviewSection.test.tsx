import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlanPreviewSection } from "./PlanPreviewSection";

describe("PlanPreviewSection", () => {
	it("renders the sample product preview with its three panels", () => {
		render(<PlanPreviewSection />);

		expect(
			screen.getByRole("heading", {
				name: "Everything in one calm, clear view.",
			}),
		).toBeTruthy();
		expect(screen.getByText("Sample preview")).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Your week, balanced" }),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Related topics, grouped" }),
		).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Focus blocks that fit" }),
		).toBeTruthy();
	});
});
