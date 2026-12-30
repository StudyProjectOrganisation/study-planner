import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { TopicClusters } from "../../../../src/app/(home)/_components/TopicClusters";

const meta = {
	title: "Pages/Home/Components/TopicClusters",
	component: TopicClusters,
} satisfies Meta<typeof TopicClusters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="w-[560px]">
			<TopicClusters />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Related topics, grouped" }),
		).toBeVisible();
		await expect(canvas.getByText("Eigenvalues")).toBeVisible();
		await expect(canvas.getByText("Gradient descent")).toBeVisible();
	},
};
