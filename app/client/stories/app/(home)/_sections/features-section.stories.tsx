import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { FeaturesSection } from "../../../../../src/app/(home)/_sections/FeaturesSection";

const meta = {
	title: "Pages/Home/Sections/FeaturesSection",
	component: FeaturesSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FeaturesSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", {
				name: "A planner that thinks like a study session.",
			}),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Reads your course PDFs" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Fits your week" }),
		).toBeVisible();
	},
};
