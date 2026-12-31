import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./checkbox";

function ControlledCheckbox({
	onCheckedChange,
}: {
	onCheckedChange?: (checked: boolean) => void;
}) {
	const [checked, setChecked] = useState(false);
	return (
		<Checkbox
			aria-label="Remember me"
			checked={checked}
			onCheckedChange={(value) => {
				setChecked(value);
				onCheckedChange?.(value);
			}}
		/>
	);
}

describe("Checkbox", () => {
	it("toggles aria-checked when clicked", () => {
		render(<ControlledCheckbox />);

		const checkbox = screen.getByRole("checkbox");
		expect(checkbox.getAttribute("aria-checked")).toBe("false");

		fireEvent.click(checkbox);
		expect(checkbox.getAttribute("aria-checked")).toBe("true");

		fireEvent.click(checkbox);
		expect(checkbox.getAttribute("aria-checked")).toBe("false");
	});

	it("reports the new value through onCheckedChange", () => {
		const onCheckedChange = vi.fn();
		render(<ControlledCheckbox onCheckedChange={onCheckedChange} />);

		fireEvent.click(screen.getByRole("checkbox"));

		expect(onCheckedChange).toHaveBeenCalledWith(true);
	});

	it("cannot be toggled while disabled", () => {
		render(<Checkbox aria-label="Locked" disabled />);

		const checkbox = screen.getByRole("checkbox");
		fireEvent.click(checkbox);

		expect(checkbox.getAttribute("aria-checked")).toBe("false");
	});
});
