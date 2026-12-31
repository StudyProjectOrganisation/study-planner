import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { FeaturesSection } from "../../../../src/app/(home)/_sections/FeaturesSection";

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
			canvas.getByRole("heading", { name: "Your toolkit" }),
		).toBeVisible();
		await expect(canvas.getByText(/Drop in syllabi/)).toBeVisible();

		await userEvent.click(canvas.getByRole("button", { name: "Week plan" }));
		await expect(
			canvas.getByText(/Topics are packed into blocks of up to 90 minutes/),
		).toBeVisible();
	},
};
