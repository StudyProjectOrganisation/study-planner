import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { StatItem } from "../../../../src/app/(home)/_components/StatItem";

const meta = {
	title: "Pages/Home/Components/StatItem",
	component: StatItem,
	args: {
		value: "90 min",
		label: "is the longest a single focus block gets",
	},
} satisfies Meta<typeof StatItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("90 min")).toBeVisible();
		await expect(
			canvas.getByText(/longest a single focus block/),
		).toBeVisible();
	},
};
