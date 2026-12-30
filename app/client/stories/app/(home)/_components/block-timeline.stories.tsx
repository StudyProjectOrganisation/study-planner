import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { BlockTimeline } from "../../../../src/app/(home)/_components/BlockTimeline";

const meta = {
	title: "Pages/Home/Components/BlockTimeline",
	component: BlockTimeline,
} satisfies Meta<typeof BlockTimeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="w-[560px]">
			<BlockTimeline />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Focus blocks that fit" }),
		).toBeVisible();
		await expect(canvas.getAllByText("45 min focus")).toHaveLength(2);
		await expect(canvas.getByText("15m break")).toBeVisible();
	},
};
