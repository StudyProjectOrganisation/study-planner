import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { TestimonialsSection } from "../../../../src/app/(home)/_sections/TestimonialsSection";

const meta = {
	title: "Pages/Home/Sections/TestimonialsSection",
	component: TestimonialsSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof TestimonialsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: /What people are saying/ }),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Alex Morgan" }),
		).toBeVisible();

		await userEvent.click(
			canvas.getByRole("button", { name: "Next testimonial" }),
		);
		await expect(
			canvas.getByRole("heading", { name: "Priya Nair" }),
		).toBeVisible();
	},
};
