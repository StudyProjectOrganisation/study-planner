import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { HowItWorksSection } from "../../../../../src/app/(home)/_sections/HowItWorksSection";

const meta = {
	title: "Pages/Home/Sections/HowItWorksSection",
	component: HowItWorksSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HowItWorksSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", {
				name: "Three steps from syllabus to study session.",
			}),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Upload your materials" }),
		).toBeVisible();
		await expect(canvas.getByText("PDF in, topics out")).toBeVisible();
	},
};
