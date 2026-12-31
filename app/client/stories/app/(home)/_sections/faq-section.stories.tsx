import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { FaqSection } from "../../../../src/app/(home)/_sections/FaqSection";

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
			canvas.getByRole("heading", { name: /Frequently asked questions/ }),
		).toBeVisible();
		await expect(canvas.getByText("What can I upload?")).toBeVisible();

		await userEvent.click(canvas.getByRole("button", { name: "View more" }));
		await expect(
			canvas.getByText("Do I need to build the schedule myself?"),
		).toBeVisible();

		await userEvent.click(canvas.getByText("What can I upload?"));
		await expect(canvas.getByText(/Course PDFs: syllabi/)).toBeVisible();
	},
};
