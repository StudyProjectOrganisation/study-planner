import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { HeroPlanPreview } from "../../../../src/app/(home)/_components/HeroPlanPreview";

const meta = {
	title: "Pages/Home/Components/HeroPlanPreview",
	component: HeroPlanPreview,
} satisfies Meta<typeof HeroPlanPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="w-[520px]">
			<HeroPlanPreview />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Your study plan")).toBeVisible();
		await expect(canvas.getByText("Eigenvalues & eigenvectors")).toBeVisible();
		await expect(
			canvas.getByText("Sample plan — illustrative data, not a live account."),
		).toBeVisible();
	},
};
