import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Highlight } from "../../../../src/app/(home)/_components/Highlight";

const meta = {
	title: "Pages/Home/Components/Highlight",
	component: Highlight,
	args: { children: "study plan", tone: "yellow" },
	argTypes: {
		tone: {
			control: "select",
			options: ["yellow", "orange", "blue", "teal", "peach"],
		},
		children: { control: "text" },
	},
} satisfies Meta<typeof Highlight>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<p className="text-2xl font-medium">
			Turn any syllabus into a <Highlight {...args} /> that fits your week.
		</p>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("study plan")).toBeVisible();
	},
};

export const AllTones: Story = {
	render: () => (
		<p className="flex flex-wrap gap-2 text-xl font-medium">
			<Highlight tone="yellow">top scores</Highlight>
			<Highlight tone="orange">identify</Highlight>
			<Highlight tone="blue">Start</Highlight>
			<Highlight tone="teal">Challenges</Highlight>
			<Highlight tone="peach">Who</Highlight>
		</p>
	),
};
