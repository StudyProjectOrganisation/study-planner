import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { CtaSection } from "../../../../../src/app/(home)/_sections/CtaSection";

const meta = {
	title: "Pages/Home/Sections/CtaSection",
	component: CtaSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CtaSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", {
				name: "Stop wondering what to study next.",
			}),
		).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: "Create my study plan" }),
		).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: "Explore features" }),
		).toBeVisible();
	},
};
