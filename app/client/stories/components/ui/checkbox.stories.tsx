import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Checkbox } from "../../../src/components/ui/checkbox";

const meta = {
	title: "Components/UI/Checkbox",
	component: Checkbox,
	args: {
		id: "remember-me",
		disabled: false,
	},
	decorators: [
		(Story) => (
			<label htmlFor="remember-me" className="flex items-center gap-2 text-sm">
				<Story />
				Remember me
			</label>
		),
	],
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => {
		const [checked, setChecked] = useState(false);
		return (
			<Checkbox
				{...args}
				checked={checked}
				onCheckedChange={(value) => setChecked(value === true)}
			/>
		);
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const checkbox = canvas.getByRole("checkbox");

		await userEvent.click(checkbox);
		await expect(checkbox).toHaveAttribute("aria-checked", "true");

		await userEvent.click(checkbox);
		await expect(checkbox).toHaveAttribute("aria-checked", "false");
	},
};

export const Checked: Story = {
	args: { checked: true, defaultChecked: undefined },
};

export const Disabled: Story = {
	args: { disabled: true },
};

export const DisabledChecked: Story = {
	args: { checked: true, disabled: true },
};
