import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopicClusters } from "./TopicClusters";

describe("TopicClusters", () => {
	it("groups related topics under their cluster labels", () => {
		render(<TopicClusters />);

		expect(
			screen.getByRole("heading", { name: "Related topics, grouped" }),
		).toBeTruthy();
		expect(screen.getByText("Linear systems")).toBeTruthy();
		expect(screen.getByText("Models & data")).toBeTruthy();
		for (const topic of [
			"Eigenvalues",
			"Diagonalization",
			"PCA",
			"Gradient descent",
			"Covariance",
		]) {
			expect(screen.getByText(topic)).toBeTruthy();
		}
	});
});
