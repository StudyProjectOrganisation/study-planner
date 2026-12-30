import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { FaqSection } from "../../../../../src/app/(home)/_sections/FaqSection";

const meta = {
	title: "Pages/Home/Sections/FaqSection",
	component: FaqSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FaqSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(
			canvas.getByRole("heading", { name: "Questions, answered." }),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "What can I upload?" }),
		).toBeVisible();

		await userEvent.click(
			canvas.getByRole("heading", { name: "What can I upload?" }),
		);
		await expect(canvas.getByText(/Course PDFs: syllabi/)).toBeVisible();
	},
};
