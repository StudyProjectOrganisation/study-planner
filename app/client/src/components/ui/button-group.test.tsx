import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./button";
import {
	ButtonGroup,
	ButtonGroupSeparator,
	ButtonGroupText,
} from "./button-group";

describe("ButtonGroup", () => {
	it("groups buttons with the group role and horizontal orientation by default", () => {
		render(
			<ButtonGroup>
				<Button>One</Button>
				<Button>Two</Button>
			</ButtonGroup>,
		);

		const group = screen.getByRole("group");
		// No explicit orientation: the attribute is omitted (horizontal styles are the default).
		expect(group.getAttribute("data-orientation")).toBeNull();
		expect(screen.getByRole("button", { name: "One" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Two" })).toBeTruthy();
	});

	it("marks the vertical orientation", () => {
		render(
			<ButtonGroup orientation="vertical">
				<Button>One</Button>
			</ButtonGroup>,
		);

		expect(screen.getByRole("group").dataset.orientation).toBe("vertical");
	});

	it("renders group text and a separator between buttons", () => {
		const { container } = render(
			<ButtonGroup>
				<ButtonGroupText>Label</ButtonGroupText>
				<Button>One</Button>
				<ButtonGroupSeparator />
				<Button>Two</Button>
			</ButtonGroup>,
		);

		expect(screen.getByText("Label")).toBeTruthy();
		expect(
			container.querySelector("[data-slot='button-group-separator']"),
		).not.toBeNull();
	});
});
