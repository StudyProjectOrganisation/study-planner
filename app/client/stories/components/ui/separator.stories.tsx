import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Separator } from "../../../src/components/ui/separator";

const meta = {
	title: "Components/UI/Separator",
	component: Separator,
	argTypes: {
		orientation: { control: "select", options: ["horizontal", "vertical"] },
	},
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
	render: (args) => (
		<div className="w-72">
			<p className="text-sm">Above the separator</p>
			<Separator {...args} className="my-4" />
			<p className="text-sm">Below the separator</p>
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Above the separator")).toBeVisible();
		await expect(canvas.getByText("Below the separator")).toBeVisible();
	},
};

export const Vertical: Story = {
	args: { orientation: "vertical" },
	render: (args) => (
		<div className="flex h-10 items-center gap-4 text-sm">
			<span>Left</span>
			<Separator {...args} />
			<span>Right</span>
		</div>
	),
};
