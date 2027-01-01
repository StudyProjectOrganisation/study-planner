import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { WeekBoard } from "../../../../src/app/(home)/_components/WeekBoard";

const meta = {
	title: "Pages/Home/Components/WeekBoard",
	component: WeekBoard,
} satisfies Meta<typeof WeekBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="w-[720px]">
			<WeekBoard />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Your week, balanced" }),
		).toBeVisible();
		await expect(canvas.getByText("Eigenvalues")).toBeVisible();
		await expect(canvas.getByText("Week 6")).toBeVisible();
	},
};
