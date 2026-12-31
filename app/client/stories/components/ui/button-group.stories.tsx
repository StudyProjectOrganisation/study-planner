import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Button } from "../../../src/components/ui/button";
import {
	ButtonGroup,
	ButtonGroupSeparator,
	ButtonGroupText,
} from "../../../src/components/ui/button-group";
import { Input } from "../../../src/components/ui/input";

const meta = {
	title: "Components/UI/ButtonGroup",
	component: ButtonGroup,
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<ButtonGroup>
			<Button variant="outline">First</Button>
			<Button variant="outline">Second</Button>
			<Button variant="outline">Third</Button>
		</ButtonGroup>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("group")).toBeVisible();
		await expect(canvas.getByRole("button", { name: "Second" })).toBeVisible();
	},
};

export const Vertical: Story = {
	args: { orientation: "vertical" },
	render: (args) => (
		<ButtonGroup {...args}>
			<Button variant="outline">First</Button>
			<Button variant="outline">Second</Button>
		</ButtonGroup>
	),
};

export const WithTextAndSeparator: Story = {
	render: () => (
		<ButtonGroup>
			<ButtonGroupText>Amount</ButtonGroupText>
			<Button variant="outline">100</Button>
			<ButtonGroupSeparator />
			<Button variant="outline">200</Button>
		</ButtonGroup>
	),
};

export const WithInput: Story = {
	render: () => (
		<ButtonGroup className="w-72">
			<Input placeholder="Search…" />
			<Button variant="outline">Search</Button>
		</ButtonGroup>
	),
};
