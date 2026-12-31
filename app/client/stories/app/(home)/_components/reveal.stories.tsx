import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Reveal } from "../../../../src/app/(home)/_components/Reveal";

const meta = {
	title: "Pages/Home/Components/Reveal",
	component: Reveal,
	args: {
		children: "Fades and rises into view as you scroll.",
		delay: 0,
		x: 0,
		y: 28,
	},
	decorators: [
		(Story) => (
			<div className="p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Reveal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<Reveal {...args}>
			<p className="rounded-[20px] bg-white p-6 text-lg font-medium shadow-sm">
				Fades and rises into view as you scroll.
			</p>
		</Reveal>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText(/Fades and rises into view/)).toBeVisible();
	},
};
