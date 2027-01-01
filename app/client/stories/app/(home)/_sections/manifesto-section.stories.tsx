import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { ManifestoSection } from "../../../../src/app/(home)/_sections/ManifestoSection";

const meta = {
	title: "Pages/Home/Sections/ManifestoSection",
	component: ManifestoSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ManifestoSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("identify")).toBeVisible();
		await expect(canvas.getByText("top scores.")).toBeVisible();
	},
};
