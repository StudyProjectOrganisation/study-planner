import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatItem } from "./StatItem";

describe("StatItem", () => {
	it("renders the value and its label", () => {
		render(
			<StatItem
				value="90 min"
				label="is the longest a single focus block gets"
			/>,
		);

		expect(screen.getByText("90 min")).toBeTruthy();
		expect(
			screen.getByText("is the longest a single focus block gets"),
		).toBeTruthy();
	});
});
