import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { ScrollProgress } from "../../../../src/app/(home)/_components/ScrollProgress";

const meta = {
	title: "Pages/Home/Components/ScrollProgress",
	component: ScrollProgress,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ScrollProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="min-h-[160vh] p-8">
			<ScrollProgress />
			<p className="mt-4">
				Scroll the page — the gradient bar at the top tracks reading progress.
			</p>
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText(/gradient bar/)).toBeVisible();
		expect(canvasElement.querySelector('[aria-hidden="true"]')).toBeTruthy();
	},
};
