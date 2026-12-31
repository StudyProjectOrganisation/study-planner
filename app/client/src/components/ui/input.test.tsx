import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input";

describe("Input", () => {
	it("renders an input with the given type and placeholder", () => {
		render(
			<Input aria-label="E-mail" type="email" placeholder="you@example.com" />,
		);

		const input = screen.getByLabelText("E-mail");
		expect(input.getAttribute("type")).toBe("email");
		expect(input.getAttribute("placeholder")).toBe("you@example.com");
	});

	it("forwards change events", () => {
		const onChange = vi.fn();
		render(<Input aria-label="Name" onChange={onChange} />);

		fireEvent.change(screen.getByLabelText("Name"), {
			target: { value: "Ada" },
		});

		expect(onChange).toHaveBeenCalled();
		expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(
			"Ada",
		);
	});

	it("is disabled when the disabled prop is set", () => {
		render(<Input aria-label="Locked" disabled defaultValue="fixed" />);

		expect(screen.getByLabelText("Locked")).toHaveProperty("disabled", true);
	});
});
