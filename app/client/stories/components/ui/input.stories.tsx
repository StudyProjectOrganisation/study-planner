import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Input } from "../../../src/components/ui/input";

const meta = {
	title: "Components/UI/Input",
	component: Input,
	args: {
		id: "story-input",
		placeholder: "you@example.com",
		disabled: false,
	},
	argTypes: {
		type: {
			control: "select",
			options: [
				"text",
				"email",
				"password",
				"number",
				"search",
				"tel",
				"url",
				"file",
			],
		},
		disabled: { control: "boolean" },
	},
	decorators: [
		(Story) => (
			<div className="w-72">
				<label htmlFor="story-input" className="mb-2 block text-sm font-medium">
					E-mail
				</label>
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: { type: "email" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByLabelText("E-mail");

		await userEvent.type(input, "you@example.com");
		await expect(input).toHaveValue("you@example.com");
	},
};

export const Password: Story = {
	args: { type: "password", placeholder: "••••••••" },
};

export const Disabled: Story = {
	args: { disabled: true, value: "Locked value" },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByLabelText("E-mail")).toBeDisabled();
	},
};

export const Invalid: Story = {
	args: { type: "email", "aria-invalid": true, defaultValue: "not-an-email" },
};
