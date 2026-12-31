import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { HeroSection } from "../../../../src/app/(home)/_sections/HeroSection";

const meta = {
	title: "Pages/Home/Sections/HeroSection",
	component: HeroSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HeroSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: /Get started/ }),
		).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: "See how it works" }),
		).toBeVisible();
		await expect(canvas.getByText("study plan")).toBeVisible();
		await expect(canvas.getByText("Your study plan")).toBeVisible();
	},
};
