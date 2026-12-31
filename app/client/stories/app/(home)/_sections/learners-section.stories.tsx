import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { LearnersSection } from "../../../../src/app/(home)/_sections/LearnersSection";

const meta = {
	title: "Pages/Home/Sections/LearnersSection",
	component: LearnersSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LearnersSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: /Who we have helped/ }),
		).toBeVisible();
		await expect(canvas.getByText("Challenges")).toBeVisible();
		await expect(canvas.getByText("ADHD")).toBeVisible();
	},
};
