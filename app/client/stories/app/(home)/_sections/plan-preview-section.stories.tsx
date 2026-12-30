import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { PlanPreviewSection } from "../../../../../src/app/(home)/_sections/PlanPreviewSection";

const meta = {
	title: "Pages/Home/Sections/PlanPreviewSection",
	component: PlanPreviewSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PlanPreviewSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", {
				name: "Everything in one calm, clear view.",
			}),
		).toBeVisible();
		await expect(canvas.getByText("Sample preview")).toBeVisible();
		await expect(
			canvas.getByText(
				"Sample product screen — illustrative data, not a live account.",
			),
		).toBeVisible();
	},
};
